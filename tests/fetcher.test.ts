import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseFeed } from '../src/fetcher/parse.ts';
import { normalizeItem, parseDate } from '../src/fetcher/normalize.ts';
import { parseRobots } from '../src/fetcher/robots.ts';
import { collect } from '../src/fetcher/collect.ts';
import { buildIngestSql } from '../src/fetcher/sql.ts';
import type { PaywallRule, SourcesConfig, Story } from '../src/shared/types.ts';
import { NOW, SETTINGS, outlet } from './helpers.ts';

const fx = (f: string) => readFileSync(`tests/fixtures/${f}`, 'utf8');
const RULES: PaywallRule[] = [
  { domain: 'example.co.nz', premium_tag: true },
  { domain: 'nzherald.co.nz', link_contains: '/premium/' },
];

describe('parsing feeds', () => {
  it('reads RSS with media images and premium tags', () => {
    const f = parseFeed(fx('rss.xml'));
    expect(f.kind).toBe('rss');
    expect(f.items).toHaveLength(3);
    expect(f.items[0].title).toContain('Kaiapoi'); // entities inside CDATA are decoded later, in normalize
    expect(f.items[0].image).toBe('https://img.example.co.nz/a.jpg');
    expect(f.items[0].categories).toEqual(['Weather']);
    expect(f.items[1].premium).toBe(true);
    expect(f.items[2].image).toBe('https://img.example.co.nz/b.jpg'); // from content
  });
  it('reads Atom', () => {
    const f = parseFeed(fx('atom.xml'));
    expect(f.items[0].link).toBe('https://atom.example.org/articles/gecko-123');
    expect(f.items[0].image).toBe('https://atom.example.org/gecko.jpg');
    expect(f.items[0].categories).toEqual(['Environment']);
  });
  it('reads RDF', () => {
    const f = parseFeed(fx('rdf.xml'));
    expect(f.items[0].published).toBe('2026-12-04T10:00:00Z');
  });
  it('rejects things that are not feeds', () => expect(() => parseFeed('<html><body>hi</body></html>')).toThrow());
});

describe('turning items into stories', () => {
  const feed = { url: 'https://example.co.nz/rss', section: 'local' as const, path_sections: { '/opinion/': 'opinion' as const, '/nz-news/': 'nz' as const } };
  const items = parseFeed(fx('rss.xml')).items;

  it('keeps only headline, short snippet, image, time and a clean link', () => {
    const s = normalizeItem(items[0], outlet(), feed, SETTINGS, RULES, NOW) as Story;
    expect(s.title).toBe('Strong winds close SH1 near Kaiapoi & Woodend');
    expect(s.url).toBe('https://example.co.nz/nz-news/350001/strong-winds');
    expect(s.snippet).toBe('Gusts of 120km/h forced the closure of State Highway 1 on Friday. More');
    expect(s.section).toBe('nz'); // from path_sections
    expect(s.regions).toEqual(expect.arrayContaining(['canterbury', 'waimakariri']));
    expect(s.categories).toEqual(expect.arrayContaining(['weather', 'transport']));
    expect(s.published).toBe(Date.parse('2026-12-04T05:10:00Z'));
  });
  it('drops paywalled stories', () => {
    expect(normalizeItem(items[1], outlet(), feed, SETTINGS, RULES, NOW)).toBe('paywalled');
    const herald = { ...items[0], link: 'https://www.nzherald.co.nz/nz/premium/abc' };
    expect(normalizeItem(herald, outlet(), feed, SETTINGS, RULES, NOW)).toBe('paywalled');
  });
  it('labels "may need subscription" outlets', () => {
    const s = normalizeItem(items[0], outlet({ paywall: 'maybe' }), feed, SETTINGS, [], NOW) as Story;
    expect(s.paywall).toBe('maybe');
  });
  it('trims full-text feeds to a snippet', () => {
    const s = normalizeItem(items[2], outlet(), feed, SETTINGS, RULES, NOW) as Story;
    expect(s.section).toBe('opinion');
    expect(s.snippet.length).toBeLessThanOrEqual(SETTINGS.snippet_chars + 1);
    expect(s.url.startsWith('https://')).toBe(true);
  });
  it('drops paid newsletter posts', () => {
    const paid = { ...items[0], description: 'A short teaser. This post is for paid subscribers.' };
    expect(normalizeItem(paid, outlet({ paywall: 'partial' }), feed, SETTINGS, [], NOW)).toBe('paid-post');
  });
  it('drops stories older than 30 days', () => {
    const old = { ...items[0], published: 'Mon, 01 Sep 2026 10:00:00 +1200' };
    expect(normalizeItem(old, outlet(), feed, SETTINGS, [], NOW)).toBe('too-old');
  });
  it('moves untagged local stories to national, and drops untagged police releases', () => {
    const plain = { ...items[0], title: 'Something happened', description: 'Somewhere', link: 'https://example.co.nz/x' };
    expect((normalizeItem(plain, outlet(), feed, SETTINGS, [], NOW) as Story).section).toBe('nz');
    expect(normalizeItem(plain, outlet({ type: 'official' }), feed, SETTINGS, [], NOW)).toBe('no-region');
  });
  it('understands NZ time zone names', () => {
    expect(parseDate('Fri, 05 Dec 2026 07:10:00 NZDT')).toBe(Date.parse('2026-12-04T18:10:00Z'));
  });
});

describe('robots.txt', () => {
  it('honours disallow rules and crawl delays', () => {
    const r = parseRobots('User-agent: *\nDisallow: /private\nAllow: /private/rss\nCrawl-delay: 7\n\nUser-agent: GPTBot\nDisallow: /', 'TheGoodWire');
    expect(r.allow('/rss/news.xml')).toBe(true);
    expect(r.allow('/private/x')).toBe(false);
    expect(r.allow('/private/rss')).toBe(true);
    expect(r.crawlDelay).toBe(7);
  });
  it('treats "Disallow: /" for everyone as blocked', () => {
    expect(parseRobots('User-agent: *\nDisallow: /', 'TheGoodWire').allow('/rss.xml')).toBe(false);
  });
  it('allows everything when the rules say nothing', () => {
    expect(parseRobots('User-agent: *\nDisallow:', 'TheGoodWire').allow('/feed')).toBe(true);
  });
});

describe('collecting feeds', () => {
  const cfg: SourcesConfig = {
    settings: SETTINGS,
    paywall_rules: RULES,
    outlets: [
      outlet({ id: 'good', feeds: [{ url: 'https://example.co.nz/rss', section: 'local', cap: 1 }] }),
      outlet({ id: 'broken', feeds: [{ url: 'https://broken.example/rss', section: 'nz' }] }),
      outlet({ id: 'notmodified', feeds: [{ url: 'https://same.example/rss', section: 'nz' }] }),
      outlet({ id: 'off', enabled: false, feeds: [{ url: 'https://off.example/rss', section: 'nz' }] }),
    ],
  };
  const fakeFetch = (async (url: string) => {
    if (url.includes('broken')) throw new Error('getaddrinfo ENOTFOUND');
    if (url.includes('same')) return new Response(null, { status: 304 });
    if (url.includes('off')) throw new Error('should not fetch disabled outlets');
    return new Response(fx('rss.xml'), { status: 200, headers: { etag: '"v1"' } });
  }) as typeof fetch;

  it('one failing feed does not break the rest; caps and 304s work', async () => {
    const res = await collect(cfg, {
      now: NOW, previous: { 'https://same.example/rss': { url: 'https://same.example/rss', outlet: 'notmodified', ok: true, status: 200, error: null, items: 3, newest: NOW - 1000, checked: 0, etag: '"x"' } },
      fetchImpl: fakeFetch, robots: async () => ({ allow: () => true, crawlDelay: 0 }), retryDelayMs: 0,
    });
    expect(res.stories).toHaveLength(1); // cap: 1
    expect(res.health['https://example.co.nz/rss'].ok).toBe(true);
    expect(res.health['https://example.co.nz/rss'].etag).toBe('"v1"');
    expect(res.health['https://broken.example/rss']).toMatchObject({ ok: false, error: 'getaddrinfo ENOTFOUND' });
    expect(res.health['https://same.example/rss']).toMatchObject({ ok: true, status: 304 });
    expect(res.health['https://off.example/rss']).toBeUndefined();
  });

  it('skips feeds that robots.txt blocks', async () => {
    const res = await collect({ ...cfg, outlets: [cfg.outlets[0]] }, {
      now: NOW, previous: {}, fetchImpl: fakeFetch, robots: async () => ({ allow: () => false, crawlDelay: null }),
    });
    expect(res.stories).toHaveLength(0);
    expect(res.health['https://example.co.nz/rss'].error).toMatch(/robots/);
  });
});

describe('saving to the database', () => {
  it('escapes text and cleans out old stories', () => {
    const s: Story = { id: 'a1', url: 'https://x.nz/1', title: "Kiwi's day", snippet: '', image: null, outlet: 'rnz', published: NOW, section: 'nz', topic: null, regions: ['canterbury'], categories: [], paywall: 'free', good: 0.5, distress: 0, celeb: false };
    const sql = buildIngestSql([s], { now: NOW, keepDays: 30, feedState: {} });
    expect(sql).toContain("'Kiwi''s day'");
    expect(sql).toContain('INSERT OR IGNORE INTO story_regions');
    expect(sql).toContain(`DELETE FROM stories WHERE published < ${NOW - 30 * 86400_000}`);
    expect(sql).toContain("'last_updated'");
  });
});

describe('overseas stories in NZ feeds', async () => {
  const { overseasSection } = await import('../src/fetcher/normalize.ts');
  it('moves clearly overseas stories out of NZ', () => {
    expect(overseasSection('Trump defends Nvidia CEO Jensen Huang after bruising week in Washington')).toBe('world');
    expect(overseasSection('Five killed in explosion at secretive Russian nuclear research centre')).toBe('world');
    expect(overseasSection('Man gunned down in lunchtime execution at suburban Sydney pub')).toBe('australia');
    expect(overseasSection("'I feel for her': Aussie prison drama Wentworth back with new spinoff")).toBe('australia');
  });
  it('keeps NZ stories, including ones that mention overseas', () => {
    expect(overseasSection('Football Ferns complete Philippines double with another 3-0 win')).toBeNull();
    expect(overseasSection('Kiwi woman detained by ICE in US airport details confrontation')).toBeNull();
    expect(overseasSection('Peters breaks his silence on negotiations')).toBeNull();
    expect(overseasSection('Multiple towns top 30C as temperature creeps up')).toBeNull();
    expect(overseasSection('Impact of caffeine on young people\u2019s blood pressure revealed')).toBeNull();
  });
});
