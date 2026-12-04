// The Good Wire server (Cloudflare Worker).
// Serves the app, answers /api/* requests and checks official alerts every 15 minutes.
import { SOURCES, capLinks, parseCap, parseGeonet, parseNzta } from '../shared/alerts.ts';
import type { Alert, StatusInfo } from '../shared/types.ts';
import { currentAlerts, feedHealth, flushUsage, getMeta, isSection, readsToday, replaceAlerts, search, setMeta, storiesByRegion, storiesBySection, usage } from './db.ts';

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  GITHUB_REPO?: string;      // e.g. "someone/the-good-wire"
  GITHUB_WORKFLOW?: string;  // e.g. "fetch.yml"
  GITHUB_TOKEN?: string;     // secret: may start the fetch workflow
}

const UA = 'TheGoodWire/1.0 (private, non-commercial family news reader)';
const HOUR = 3600_000;
const REFRESH_GAP = 10 * 60_000;
/** Cloudflare D1 free plan: rows read per day. */
const FREE_READS_PER_DAY = 5_000_000;

const json = (data: unknown, maxAge = 0, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });

const clampInt = (v: string | null, min: number, max: number, dflt: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : dflt;
};

async function status(env: Env, now: number): Promise<StatusInfo> {
  const [last, health, refreshed] = await Promise.all([getMeta(env.DB, 'last_updated'), feedHealth(env.DB), getMeta(env.DB, 'refresh_requested')]);
  const lastUpdated = last ? Number(last) : null;
  const gate = Math.max(lastUpdated ?? 0, refreshed ? Number(refreshed) : 0) + REFRESH_GAP;
  return {
    lastUpdated,
    feedsOk: health.filter((h) => h.ok && !h.stale).length,
    feedsTotal: health.length,
    refreshAvailableAt: gate > now ? gate : null,
  };
}

async function handleApi(req: Request, env: Env, url: URL): Promise<Response> {
  const now = Date.now();
  const p = url.pathname;

  if (p === '/api/status') return json(await status(env, now));

  if (p === '/api/home') {
    const since = now - 48 * HOUR;
    const region = url.searchParams.get('region');
    const [nz, world, australia, goodnews, interests, opinion, reads, local] = await Promise.all([
      storiesBySection(env.DB, 'nz', since, 220),
      storiesBySection(env.DB, 'world', since, 80),
      storiesBySection(env.DB, 'australia', since, 30),
      storiesBySection(env.DB, 'goodnews', now - 7 * 24 * HOUR, 30),
      storiesBySection(env.DB, 'interests', since, 80),
      storiesBySection(env.DB, 'opinion', now - 72 * HOUR, 40),
      storiesBySection(env.DB, 'reads', now - 7 * 24 * HOUR, 20),
      region ? storiesByRegion(env.DB, region, now - 72 * HOUR, 80) : Promise.resolve([]),
    ]);
    return json({ nz, world, australia, goodnews, interests, opinion, reads, local, status: await status(env, now) }, 60);
  }

  if (p === '/api/stories') {
    const section = url.searchParams.get('section');
    const hours = clampInt(url.searchParams.get('hours'), 1, 24 * 30, 72);
    const limit = clampInt(url.searchParams.get('limit'), 1, 400, 200);
    const since = now - hours * HOUR;
    if (section === 'local') {
      const region = url.searchParams.get('region');
      if (!region || !/^[a-z-]+$/.test(region)) return json({ error: 'region needed' }, 0, 400);
      return json({ stories: await storiesByRegion(env.DB, region, since, limit) }, 60);
    }
    if (!isSection(section)) return json({ error: 'unknown section' }, 0, 400);
    return json({ stories: await storiesBySection(env.DB, section, since, limit) }, 60);
  }

  if (p === '/api/search') {
    const q = (url.searchParams.get('q') ?? '').slice(0, 100);
    return json({ stories: await search(env.DB, q) }, 60);
  }

  if (p === '/api/alerts') return json({ alerts: await currentAlerts(env.DB, now), checked: Number(await getMeta(env.DB, 'alerts_checked')) || null }, 60);

  if (p === '/api/feeds') return json({ feeds: await feedHealth(env.DB), usage: { readsToday: await readsToday(env.DB, now), readLimit: FREE_READS_PER_DAY } }, 60);

  if (p === '/api/refresh' && req.method === 'POST') return refresh(env, now);

  return json({ error: 'not found' }, 0, 404);
}

/** The refresh button: asks GitHub to run the fetch job now, at most once every 10 minutes for everyone. */
async function refresh(env: Env, now: number): Promise<Response> {
  const s = await status(env, now);
  if (s.refreshAvailableAt) return json({ result: 'recent', ...s });
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) return json({ result: 'unavailable', ...s });
  await setMeta(env.DB, 'refresh_requested', String(now));
  const r = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/${env.GITHUB_WORKFLOW ?? 'fetch.yml'}/dispatches`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': UA, 'x-github-api-version': '2022-11-28' },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (!r.ok) return json({ result: 'failed', ...s }, 0, 502);
  return json({ result: 'started', ...(await status(env, now)) });
}

async function get(url: string, accept: string): Promise<string> {
  const r = await fetch(url, { headers: { 'user-agent': UA, accept }, signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

/** Checks one alert source and saves the result. Keeps the previous alerts if the source can't be reached. */
export async function checkAlerts(env: Env, which: 'metservice' | 'nema' | 'roads', now = Date.now()): Promise<void> {
  if (which === 'roads') {
    const [nzta, quakes] = await Promise.allSettled([
      get(SOURCES.nzta, 'application/json').then((t) => parseNzta(t, now)),
      get(SOURCES.geonet, 'application/vnd.geo+json;version=2').then((t) => parseGeonet(t, now)),
    ]);
    if (nzta.status === 'fulfilled') await replaceAlerts(env.DB, 'nzta', nzta.value, now);
    if (quakes.status === 'fulfilled') await replaceAlerts(env.DB, 'geonet', quakes.value, now);
  } else {
    const atom = await get(SOURCES[which], 'application/atom+xml');
    const links = capLinks(atom).slice(0, 25);
    const caps = await Promise.allSettled(links.map((l) => get(l, 'application/cap+xml, application/xml')));
    const alerts = caps.flatMap((c) => (c.status === 'fulfilled' ? [parseCap(c.value, which, now)] : [])).filter((a): a is Alert => !!a);
    // If some CAP files failed, keep going with the ones we have rather than wiping everything.
    if (caps.length === 0 || alerts.length > 0 || caps.every((c) => c.status === 'fulfilled')) await replaceAlerts(env.DB, which, alerts, now);
  }
  await setMeta(env.DB, 'alerts_checked', String(now));
}

export default {
  async fetch(req: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(req, env, url);
      } catch (e) {
        console.error(e);
        return json({ error: 'server error' }, 0, 500);
      } finally {
        // Save the read count now and then (every 5,000 rows or 5 minutes), after the reply has gone.
        const now = Date.now();
        if (ctx && (usage.reads >= 5000 || now - usage.flushed > 5 * 60_000)) ctx.waitUntil(flushUsage(env.DB, now).catch(() => {}));
      }
    }
    return env.ASSETS.fetch(req);
  },

  async scheduled(event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const which = event.cron.startsWith('0,') ? 'metservice' : event.cron.startsWith('1,') ? 'nema' : 'roads';
    ctx.waitUntil(checkAlerts(env, which));
  },
} satisfies ExportedHandler<Env>;
