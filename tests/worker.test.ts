import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import worker, { checkAlerts, type Env } from '../src/worker/index.ts';
import { ftsQuery } from '../src/worker/db.ts';
import { buildIngestSql } from '../src/fetcher/sql.ts';
import { capLinks, parseCap, parseNzta, parseGeonet, alertsForTown, isBannerAlert } from '../src/shared/alerts.ts';
import { findTown } from '../src/shared/places.ts';
import type { Alert, Story } from '../src/shared/types.ts';
import { makeD1 } from './d1.ts';
import { story } from './helpers.ts';

const fx = (f: string) => readFileSync(`tests/fixtures/${f}`, 'utf8');
const now = Date.now();

function envWith(stories: Story[], extra: Partial<Env> = {}): Env {
  const DB = makeD1();
  DB.raw.exec(buildIngestSql(stories, { now, keepDays: 30, feedState: { a: { url: 'a', outlet: 'rnz', ok: true, status: 200, error: null, items: 3, newest: now, checked: now } } }));
  return { DB, ASSETS: { fetch: async () => new Response('app') } as unknown as Fetcher, ...extra };
}
const call = (env: Env, path: string, init?: RequestInit) => worker.fetch(new Request("https://x.test" + path, init), env);

describe('server API', () => {
  const s1 = story({ title: 'Kaiapoi river walkway reopens', regions: ['canterbury', 'waimakariri'], section: 'local', published: now - 3600_000 });
  const s2 = story({ title: 'Parliament passes budget bill', published: now - 2 * 3600_000 });
  const s3 = story({ title: 'Ancient story', published: now - 40 * 86400_000 });
  let env: Env;
  beforeEach(() => { env = envWith([s1, s2, s3]); });

  it('serves the home bundle with local stories for a region', async () => {
    const r = await call(env, '/api/home?region=waimakariri');
    const body = await r.json() as Record<string, Story[]> & { status: { lastUpdated: number } };
    expect(body.nz.map((s) => s.title)).toEqual(['Parliament passes budget bill']);
    expect(body.local.map((s) => s.title)).toEqual(['Kaiapoi river walkway reopens']);
    expect(body.local[0].regions).toEqual(['canterbury', 'waimakariri']);
    expect(body.status.lastUpdated).toBe(now);
    expect(r.headers.get('x-robots-tag')).toContain('noindex');
  });

  it('clears out stories older than 30 days', async () => {
    const r = await (await call(env, '/api/stories?section=nz&hours=2000')).json() as { stories: Story[] };
    expect(r.stories.map((s) => s.title)).not.toContain('Ancient story');
  });

  it('searches headlines, with partial last words', async () => {
    const r = await (await call(env, '/api/search?q=walkway reop')).json() as { stories: Story[] };
    expect(r.stories.map((s) => s.title)).toEqual(['Kaiapoi river walkway reopens']);
    expect(ftsQuery('"; DROP TABLE stories; --')).toBe('"drop" "table" "stories"*');
    expect(ftsQuery('  ')).toBeNull();
  });

  it('rejects unknown sections and bad regions', async () => {
    expect((await call(env, '/api/stories?section=nope')).status).toBe(400);
    expect((await call(env, '/api/stories?section=local&region=../x')).status).toBe(400);
  });

  it('hands everything else to the app', async () => {
    expect(await (await call(env, '/settings')).text()).toBe('app');
  });
});

describe('refresh button', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('says "recent" if news was fetched under 10 minutes ago', async () => {
    const env = envWith([]);
    const r = await (await call(env, '/api/refresh', { method: 'POST' })).json() as { result: string };
    expect(r.result).toBe('recent');
  });

  it('starts the GitHub job once, then waits 10 minutes', async () => {
    const env = envWith([], { GITHUB_TOKEN: 't', GITHUB_REPO: 'me/repo' });
    await (env.DB as unknown as { raw: { exec: (s: string) => void } }).raw.exec(`UPDATE meta SET value='${now - 3600_000}' WHERE key='last_updated'`);
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const first = await (await call(env, '/api/refresh', { method: 'POST' })).json() as { result: string; refreshAvailableAt: number };
    expect(first.result).toBe('started');
    expect(fetchMock).toHaveBeenCalledWith('https://api.github.com/repos/me/repo/actions/workflows/fetch.yml/dispatches', expect.objectContaining({ method: 'POST' }));
    expect(first.refreshAvailableAt).toBeGreaterThan(now);
    const second = await (await call(env, '/api/refresh', { method: 'POST' })).json() as { result: string };
    expect(second.result).toBe('recent');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('says "unavailable" when GitHub is not set up (local development)', async () => {
    const env = envWith([]);
    await (env.DB as unknown as { raw: { exec: (s: string) => void } }).raw.exec(`UPDATE meta SET value='${now - 3600_000}' WHERE key='last_updated'`);
    const r = await (await call(env, '/api/refresh', { method: 'POST' })).json() as { result: string };
    expect(r.result).toBe('unavailable');
  });
});

describe('official alerts', () => {
  const T0 = Date.parse('2026-12-05T00:00:00Z');

  it('reads the MetService warning list and CAP files word for word', () => {
    const links = capLinks(fx('metservice.atom'));
    expect(links.length).toBe(8);
    expect(links[0]).toMatch(/^https:\/\/alerts\.metservice\.com\/cap\/alert\?id=/);
    const a = parseCap(fx('cap-yellow.xml'), 'metservice', T0)!;
    expect(a).toMatchObject({ kind: 'weather', level: 'yellow', title: 'Heavy Rain Watch', area: 'The Tararua Range' });
    expect(a.description).toContain('Periods of heavy rain');
    expect(a.polygons[0].length).toBeGreaterThan(10);
  });

  it('ignores expired, cancelled and test CAP alerts', () => {
    expect(parseCap(fx('cap-yellow.xml'), 'metservice', Date.parse('2027-01-01T00:00:00Z'))).toBeNull();
    expect(parseCap(fx('cap-yellow.xml').replace('<status>Actual', '<status>Test'), 'metservice', T0)).toBeNull();
    expect(parseCap(fx('cap-yellow.xml').replace('<msgType>Alert', '<msgType>Cancel'), 'metservice', T0)).toBeNull();
  });

  it('keeps only active NZTA closures and unplanned hazards', () => {
    const roads = parseNzta(fx('nzta.json'), T0);
    expect(roads).toHaveLength(2);
    expect(roads[0]).toMatchObject({ kind: 'road', regions: ['southland'] });
    expect(roads[0].title).toContain('Road Closed');
    expect(roads[0].point![0]).toBeLessThan(-40); // latitude first
  });

  it('reads GeoNet quakes from the last day', () => {
    const q = parseGeonet(fx('quake.json'), Date.parse('2026-12-04T20:00:00Z'));
    expect(q.length).toBeGreaterThan(0);
    expect(q[0].title).toMatch(/^M\d\.\d earthquake/);
  });

  it('matches alerts to a town', () => {
    const woodend = findTown('woodend');
    const box: [number, number][] = [[-43.0, 172.3], [-43.0, 173.0], [-43.6, 173.0], [-43.6, 172.3]];
    const mk = (over: Partial<Alert>): Alert => ({ id: Math.random().toString(), kind: 'weather', level: 'orange', title: 'x', description: '', issuer: 'MetService', url: '', onset: null, expires: null, area: '', polygons: [], point: null, regions: [], updated: T0, ...over });
    const here = mk({ title: 'Wind warning here', polygons: [box] });
    const far = mk({ title: 'Rain far away', polygons: [[[-45, 170], [-45, 170.5], [-45.5, 170.5]]] });
    const civil = mk({ kind: 'civil', level: 'red', title: 'Tsunami warning' });
    const road = mk({ kind: 'road', level: 'orange', title: 'SH1 closed', point: [-43.38, 172.65] });
    const farRoad = mk({ kind: 'road', title: 'SH94 closed', point: [-44.9, 168.1] });
    const out = alertsForTown([here, far, civil, road, farRoad], woodend, T0).map((x) => x.alert.title);
    expect(out).toEqual(['Tsunami warning', 'Wind warning here', 'SH1 closed']);
    expect(isBannerAlert(mk({ level: 'yellow' }))).toBe(false);
    expect(isBannerAlert(civil)).toBe(true);
  });

  it('saves alerts and keeps old ones if a source is unreachable', async () => {
    const env = envWith([]);
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (url.includes('trafficnz')) return new Response(fx('nzta.json'));
      return new Response('down', { status: 503 });
    }));
    await checkAlerts(env, 'roads', T0);
    let r = await (await call(env, '/api/alerts')).json() as { alerts: Alert[] };
    expect(r.alerts.filter((a) => a.kind === 'road')).toHaveLength(2);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('down', { status: 503 })));
    await checkAlerts(env, 'roads', T0);
    r = await (await call(env, '/api/alerts')).json() as { alerts: Alert[] };
    expect(r.alerts.filter((a) => a.kind === 'road')).toHaveLength(2);
    vi.unstubAllGlobals();
  });
});

describe('database use counter', () => {
  it('counts rows read and reports them on the feed health endpoint', async () => {
    const { usage, flushUsage, readsToday } = await import('../src/worker/db.ts');
    const env = envWith([story({ published: now - 1000 }), story({ published: now - 2000 })]);
    usage.reads = 0;
    await call(env, '/api/home?region=canterbury');
    expect(usage.reads).toBeGreaterThan(0);
    const before = usage.reads;
    await flushUsage(env.DB, now);
    expect(usage.reads).toBe(0);
    expect(await readsToday(env.DB, now)).toBeGreaterThanOrEqual(before);
    const r = await (await call(env, '/api/feeds')).json() as { usage: { readsToday: number; readLimit: number } };
    expect(r.usage.readLimit).toBe(5_000_000);
    expect(r.usage.readsToday).toBeGreaterThanOrEqual(before);
  });
});
