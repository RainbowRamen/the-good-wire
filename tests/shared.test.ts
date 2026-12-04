import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { canonicalUrl, decodeEntities, hashId, makeSnippet, stripHtml, fold } from '../src/shared/text.ts';
import { tagRegions, findTown, TOWNS } from '../src/shared/places.ts';
import { classify } from '../src/shared/classify.ts';
import { groupStories, keyTokens } from '../src/shared/group.ts';
import { DEFAULT_PREFS, filterStories, prepare, hideImage } from '../src/shared/rank.ts';
import { buildDigest, digestOpenByDefault } from '../src/shared/digest.ts';
import { pointInPolygon, distanceKm } from '../src/shared/geo.ts';
import { validateSources } from '../src/shared/sources.ts';
import { NOW, OUTLETS, story } from './helpers.ts';
import { parseWeather, localTime, uvWords } from '../src/app/lib/weather.ts';
import { parsePlaces } from '../src/app/lib/placeSearch.ts';
import { rateHour, rateActivity, rateAll } from '../src/app/lib/activity.ts';
import type { Hour } from '../src/app/lib/weather.ts';
import { homeTown, nearestTown, placeToTown } from '../src/shared/places.ts';
import { openMeteoSample } from './fixtures/open-meteo.ts';

describe('sources.yaml', () => {
  it('is valid', () => {
    const raw = parse(readFileSync('sources.yaml', 'utf8'));
    expect(validateSources(raw)).toEqual([]);
  });
  it('keeps The Spinoff and paid-only outlets switched off', () => {
    const raw = parse(readFileSync('sources.yaml', 'utf8'));
    const byId = Object.fromEntries(raw.outlets.map((o: { id: string }) => [o.id, o]));
    expect(byId.spinoff.enabled).toBe(false);
    expect(byId.businessdesk.enabled).toBe(false);
  });
  it('explains problems in plain words', () => {
    const p = validateSources({ settings: {}, outlets: [{ id: 'Bad Id', name: 'x', homepage: 'nope', region: 'mars', paywall: 'free', lean: 'up', enabled: 'yes', feeds: [] }] });
    expect(p.join('\n')).toMatch(/lowercase/);
    expect(p.join('\n')).toMatch(/lean/);
    expect(p.join('\n')).toMatch(/at least one feed/);
  });
});

describe('text helpers', () => {
  it('strips HTML and decodes entities', () => {
    expect(stripHtml('<p>Kia ora &amp; <b>welcome</b>&#8217;s</p><script>x()</script>')).toBe('Kia ora & welcome’s');
    expect(decodeEntities('Kaik&omacr;ura')).toBe('Kaikōura');
  });
  it('makes short snippets at a word boundary', () => {
    const s = makeSnippet('word '.repeat(100), 50);
    expect(s.length).toBeLessThanOrEqual(51);
    expect(s.endsWith('…')).toBe(true);
    expect(makeSnippet('Short text. The post Hello appeared first on Some Blog.')).toBe('Short text.');
  });
  it('removes tracking from links and hashes them consistently', () => {
    expect(canonicalUrl('http://a.nz/x?utm_source=rss&id=3#top')).toBe('https://a.nz/x?id=3');
    expect(hashId('abc')).toBe(hashId('abc'));
    expect(hashId('abc')).not.toBe(hashId('abd'));
  });
  it('folds macrons', () => expect(fold('Whangārei, Kaikōura!')).toBe('whangarei kaikoura'));
});

describe('place tagging', () => {
  it('finds Waimakariri towns', () => {
    expect(tagRegions('Flooding in Kaiapoi and Rangiora')).toEqual(expect.arrayContaining(['canterbury', 'waimakariri']));
  });
  it('handles macrons', () => expect(tagRegions('Kaikōura road reopens')).toContain('kaikoura'));
  it('ignores famous people and foreign places with town names', () => {
    expect(tagRegions('Lewis Hamilton wins in Monaco')).not.toContain('waikato');
    expect(tagRegions('Nelson Mandela remembered')).not.toContain('nelson-tasman');
    expect(tagRegions('Oxford University study on sleep')).not.toContain('canterbury');
  });
  it('accepts ambiguous names used as places', () => {
    expect(tagRegions('Oxford school gets new hall')).toContain('waimakariri');
    expect(tagRegions('Crash closes road in Hamilton')).toContain('waikato');
  });
  it('defaults to Woodend', () => {
    expect(findTown('nope').id).toBe('woodend');
    expect(TOWNS.length).toBeGreaterThan(60);
  });
});

describe('classification', () => {
  it('scores good news', () => {
    const s = classify('Volunteers rescue stranded dolphins in heartwarming effort', '');
    expect(s.good).toBeGreaterThan(0.6);
    expect(s.distress).toBe(0);
  });
  it('does not mistake bad news with upbeat words for good news', () => {
    expect(classify('Award-winning civil construction business insolvent, administrators appointed', '').good).toBeLessThan(0.4);
    expect(classify('Pawn shop discovery provides breakthrough in burglary case', '').good).toBeLessThan(0.6);
    expect(classify('Award-winning former cop jailed for stealing police handgun', '').good).toBeLessThan(0.4);
  });
  it('scores distressing news', () => {
    const s = classify('Two killed in fatal crash', 'Police say a man died at the scene.');
    expect(s.distress).toBeGreaterThan(0.6);
    expect(s.good).toBeLessThan(0.2);
    expect(s.categories).toContain('crime');
  });
  it('spots celebrity stories', () => {
    expect(classify('Taylor Swift announces tour', '').celeb).toBe(true);
    expect(classify('Council approves budget', '').celeb).toBe(false);
  });
  it('tags topics', () => {
    expect(classify('All Blacks name squad', '').categories).toContain('sport');
    expect(classify('Heavy rain warning for Canterbury', '').categories).toContain('weather');
  });
  it('treats good-news sources as good', () => expect(classify('Something', '', [], { goodSource: true }).good).toBeGreaterThanOrEqual(0.85));
});

describe('grouping duplicate coverage', () => {
  it('groups the same event from different outlets, free version first', () => {
    const a = story({ outlet: 'thepress', title: 'Strong winds close State Highway 1 near Kaiapoi', paywall: 'maybe', image: 'https://x/1.jpg' });
    const b = story({ outlet: 'rnz', title: 'State Highway 1 closed near Kaiapoi due to strong winds' });
    const c = story({ outlet: 'stuff', title: 'Kaiapoi: strong winds force SH1 closure, State Highway 1 shut' });
    const d = story({ outlet: 'bbc', title: 'Election results announced in Germany' });
    const groups = groupStories([a, b, c, d]);
    expect(groups).toHaveLength(2);
    const g = groups.find((x) => x.stories.length > 1)!;
    expect(g.stories).toHaveLength(3);
    expect(g.lead.paywall).toBe('free');
    expect(g.stories.at(-1)!.outlet).toBe('thepress');
  });
  it('does not group stories days apart', () => {
    const a = story({ title: 'Strong winds close State Highway 1 near Kaiapoi', published: NOW });
    const b = story({ outlet: 'stuff', title: 'Strong winds close State Highway 1 near Kaiapoi', published: NOW - 4 * 86400_000 });
    expect(groupStories([a, b])).toHaveLength(2);
  });
  it('keeps one version per outlet', () => {
    const a = story({ outlet: 'rnz', title: 'Budget surplus forecast by Treasury officials' });
    const b = story({ outlet: 'rnz', title: 'Treasury officials forecast budget surplus' });
    expect(groupStories([a, b])[0].stories).toHaveLength(1);
  });
  it('ignores filler words', () => expect([...keyTokens('The latest: what we know about the storm')]).toEqual(['know', 'storm']));
});

describe('personal filtering and ranking', () => {
  it('filters muted outlets, topics and leans', () => {
    const list = [
      story({ outlet: 'kiwiblog', section: 'opinion' }),
      story({ outlet: 'rnz', title: 'Rugby final tonight', categories: ['sport'] }),
      story({ outlet: 'rnz', title: 'Budget news' }),
      story({ outlet: 'spinoff' }), // disabled outlet
    ];
    const out = filterStories(list, { ...DEFAULT_PREFS, leans: ['centre', 'left', 'unrated'], mutedTopics: ['sport'] }, OUTLETS);
    expect(out.map((s) => s.title)).toEqual(['Budget news']);
  });
  it('mutes free words', () => {
    const out = filterStories([story({ title: 'Royal visit to Auckland' })], { ...DEFAULT_PREFS, mutedTopics: ['royal'] }, OUTLETS);
    expect(out).toHaveLength(0);
  });
  it('the good-news slider lifts good stories', () => {
    const plain = story({ title: 'Council meeting on Tuesday', good: 0.3 });
    const happy = story({ title: 'Kererū numbers soar thanks to volunteers', good: 0.9, published: NOW - 3 * 3600_000 });
    const low = prepare([plain, happy], { ...DEFAULT_PREFS, goodLevel: 0 }, OUTLETS, { now: NOW });
    const high = prepare([plain, happy], { ...DEFAULT_PREFS, goodLevel: 1 }, OUTLETS, { now: NOW });
    expect(low[0].lead.id).toBe(plain.id);
    expect(high[0].lead.id).toBe(happy.id);
  });
  it('calm mode ranks distressing stories lower unless major or local, and hides their photos', () => {
    const sad = story({ title: 'Man killed in attack overseas', distress: 0.9, image: 'https://x/a.jpg' });
    const ok = story({ title: 'Library opening hours extended', published: NOW - 4 * 3600_000 });
    const calm = { ...DEFAULT_PREFS, calm: true };
    const r = prepare([sad, ok], calm, OUTLETS, { now: NOW });
    expect(r[0].lead.id).toBe(ok.id);
    expect(hideImage(r[1], calm)).toBe(true);
    const localSad = { ...sad, id: 'local', regions: ['waimakariri'] };
    const r2 = prepare([localSad, ok], calm, OUTLETS, { now: NOW, localRegions: ['canterbury', 'waimakariri'] });
    expect(r2[0].lead.id).toBe('local');
  });
  it('a story only a paywalled outlet covers is hidden by default, and shown when the setting is off', () => {
    const paid = story({ title: 'Ashley Gorge track upgrade approved by council', outlet: 'thepress', paywall: 'maybe' });
    const free = story({ title: 'Library opening hours extended' });
    expect(prepare([paid, free], DEFAULT_PREFS, OUTLETS, { now: NOW }).map((g) => g.lead.id)).toEqual([free.id]);
    expect(prepare([paid, free], { ...DEFAULT_PREFS, hidePaywalled: false }, OUTLETS, { now: NOW })).toHaveLength(2);
  });
  it('when a free outlet covers the same story, the free version leads and the story stays', () => {
    const title = 'Waimakariri water main replacement finished early on Rangiora street';
    const paid = story({ title, outlet: 'thepress', paywall: 'maybe', image: 'https://x/p.jpg' });
    const free = story({ title, outlet: 'rnz' });
    const r = prepare([paid, free], DEFAULT_PREFS, OUTLETS, { now: NOW });
    expect(r).toHaveLength(1);
    expect(r[0].lead.outlet).toBe('rnz');
    expect(r[0].stories.map((s) => s.outlet)).toContain('thepress');
  });
  it('reduces celebrity stories by default', () => {
    const celeb = story({ title: 'Pop star wedding photos', celeb: true });
    const news = story({ title: 'Water restrictions eased', published: NOW - 5 * 3600_000 });
    expect(prepare([celeb, news], DEFAULT_PREFS, OUTLETS, { now: NOW })[0].lead.id).toBe(news.id);
  });
});

describe('morning digest', () => {
  it('picks two national, one local, one world and one good story without repeats', () => {
    const g = (title: string) => groupStories([story({ title })])[0];
    const nz = [g('Alpha national story'), g('Bravo national story'), g('Charlie national story')];
    const d = buildDigest({ nz, local: [nz[0], g('Delta local story')], world: [g('Echo world story')], good: [g('Foxtrot good story')] });
    expect(d.map((x) => x.label)).toEqual(['New Zealand', 'New Zealand', 'Local', 'World', 'Good news']);
    expect(d[2].group.lead.title).toBe('Delta local story');
  });
  it('is open in the NZ morning only', () => {
    expect(digestOpenByDefault(new Date('2026-12-04T19:00:00Z'))).toBe(true);  // 8am NZDT
    expect(digestOpenByDefault(new Date('2026-12-05T02:00:00Z'))).toBe(false); // 3pm NZDT
  });
});

describe('geo', () => {
  it('detects points inside a polygon', () => {
    const ring: [number, number][] = [[-43.0, 172.0], [-43.0, 173.0], [-43.6, 173.0], [-43.6, 172.0]];
    expect(pointInPolygon(-43.32, 172.66, ring)).toBe(true);
    expect(pointInPolygon(-45.87, 170.5, ring)).toBe(false);
  });
  it('measures distance', () => expect(distanceKm(-43.32, 172.66, -43.53, 172.64)).toBeGreaterThan(20));
});

describe('weather', () => {
  it('reads the next 24 hours from this hour, and 10 days', () => {
    const w = parseWeather(openMeteoSample(), 0);
    expect(w.hours).toHaveLength(24);
    expect(w.hours[0].time).toBe('2026-12-05T14:00');
    expect(w.days).toHaveLength(10);
    expect(w.days[1]).toMatchObject({ rain: 80, mm: 12.4, sunrise: '2026-12-06T05:43' });
    expect(w.humidity).toBe(62);
  });
  it('formats local times and UV in plain words', () => {
    expect(localTime('2026-12-05T14:00')).toBe('2 pm');
    expect(localTime('2026-12-05T00:00')).toBe('12 am');
    expect(localTime('2026-12-05T05:43', true)).toBe('5:43 am');
    expect([uvWords(1), uvWords(4), uvWords(7), uvWords(9.4), uvWords(12)]).toEqual(['Low', 'Moderate', 'High', 'Very high', 'Extreme']);
  });
});

describe('places anywhere in NZ', () => {
  it('reads place search results, NZ only, with a helpful area', () => {
    const out = parsePlaces({ results: [
      { id: 2186280, name: 'Kaiapoi', latitude: -43.3833, longitude: 172.65, country_code: 'NZ', admin1: 'Canterbury', admin2: 'Waimakariri District' },
      { id: 1, name: 'Kaiapoi', latitude: 10, longitude: 10, country_code: 'AU', admin1: 'Nowhere' },
    ] });
    expect(out).toEqual([{ id: 'g2186280', name: 'Kaiapoi', lat: -43.383, lon: 172.65, area: 'Waimakariri District, Canterbury' }]);
    expect(parsePlaces({})).toEqual([]);
  });
  it('a searched place takes its region from the nearest listed town', () => {
    const p = { id: 'g1', name: 'Sefton', lat: -43.25, lon: 172.67, area: 'Canterbury' };
    expect(nearestTown(p.lat, p.lon).region).toBe('canterbury');
    expect(placeToTown(p)).toMatchObject({ id: 'g1', name: 'Sefton', lat: -43.25, region: 'canterbury' });
  });
  it('home is the searched place if chosen, otherwise the listed town', () => {
    const p = { id: 'g1', name: 'Sefton', lat: -43.25, lon: 172.67, area: '' };
    expect(homeTown('woodend', null).name).toBe('Woodend');
    expect(homeTown('woodend', p).name).toBe('Sefton');
  });
});

describe('conditions for getting outside', () => {
  const hour = (hh: number, o: Partial<Hour> = {}): Hour => ({ time: `2026-12-06T${String(hh).padStart(2, '0')}:00`, temp: 15, feels: 15, humidity: 60,
    code: 1, isDay: hh >= 6 && hh < 21, rain: 0, mm: 0, wind: 8, gust: 15, dir: 0, uv: 3, ...o });
  it('a mild, still, dry hour is great for everything', () => {
    for (const id of ['run', 'walk', 'cycle', 'garden'] as const) expect(rateHour(hour(9, { feels: 16 }), id).score).toBeGreaterThanOrEqual(8);
  });
  it('wind hurts cycling more than walking, and says why', () => {
    const windy = hour(9, { wind: 32, gust: 50 });
    expect(rateHour(windy, 'cycle').score).toBeLessThan(rateHour(windy, 'walk').score);
    expect(rateHour(windy, 'cycle').why).toBe('Strong wind');
  });
  it('rain and thunderstorms make it poor', () => {
    expect(rateHour(hour(9, { mm: 3, rain: 90 }), 'cycle').why).toBe('Rain');
    expect(rateHour(hour(9, { code: 95 }), 'run').score).toBe(0);
  });
  it('finds the best two daylight hours of the day', () => {
    const day = Array.from({ length: 24 }, (_, h) => hour(h, h === 7 || h === 8 ? { feels: 14 } : { feels: 29, uv: 9 }));
    const r = rateActivity(day, 'run')!;
    expect(r.best).toBe('7–9 am');
    expect(r.word).toBe('Great');
  });
  it('gives nothing once the daylight is over', () => {
    expect(rateAll([hour(22), hour(23)])).toEqual([]);
  });
  it('every day of the forecast has its own hours', () => {
    const w = parseWeather(openMeteoSample(), 0);
    expect(w.days[3].hours).toHaveLength(24);
    expect(w.days[3].hours[0].time).toBe('2026-12-08T00:00');
    expect(rateAll(w.days[3].hours)).toHaveLength(4);
  });
});
