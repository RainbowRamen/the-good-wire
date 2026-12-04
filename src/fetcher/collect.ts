// Fetches every enabled feed politely and turns the items into stories.
// One failing feed never stops the rest.
import type { FeedHealth, OutletConfig, SourcesConfig, Story } from '../shared/types.ts';
import { parseFeed } from './parse.ts';
import { normalizeItem } from './normalize.ts';
import { robotsFor, type RobotsRules } from './robots.ts';

export interface CollectOptions {
  now: number;
  previous: Record<string, FeedHealth>;
  only?: string[];                       // outlet ids, for testing
  fetchImpl?: typeof fetch;
  robots?: (origin: string) => Promise<RobotsRules>;
  hostConcurrency?: number;
  retryDelayMs?: number;
  log?: (msg: string) => void;
}

export interface CollectResult {
  stories: Story[];
  health: Record<string, FeedHealth>;
  skipped: Record<string, number>;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function describeError(e: unknown): string {
  if (!(e instanceof Error)) return String(e);
  if (e.name === 'TimeoutError') return 'Timed out';
  const cause = (e as Error & { cause?: { code?: string; message?: string } }).cause;
  return cause?.code ? `${e.message} (${cause.code})` : cause?.message ? `${e.message} (${cause.message})` : e.message;
}

export async function collect(cfg: SourcesConfig, opts: CollectOptions): Promise<CollectResult> {
  const { settings } = cfg;
  const doFetch = opts.fetchImpl ?? fetch;
  const log = opts.log ?? (() => {});
  const robots = opts.robots ?? ((origin: string) => robotsFor(origin, settings.user_agent, 'TheGoodWire'));

  // Group feeds by website so each site is visited one request at a time.
  const byHost = new Map<string, { outlet: OutletConfig; feedIndex: number }[]>();
  for (const outlet of cfg.outlets) {
    if (!outlet.enabled) continue;
    if (opts.only && !opts.only.includes(outlet.id)) continue;
    outlet.feeds.forEach((f, feedIndex) => {
      const host = new URL(f.url).host;
      const list = byHost.get(host) ?? [];
      list.push({ outlet, feedIndex });
      byHost.set(host, list);
    });
  }

  const stories = new Map<string, Story>();
  const health: Record<string, FeedHealth> = {};
  const skipped: Record<string, number> = {};

  async function doHost(host: string, jobs: { outlet: OutletConfig; feedIndex: number }[]) {
    const origin = 'https://' + host;
    const rules = await robots(origin);
    for (let i = 0; i < jobs.length; i++) {
      const { outlet, feedIndex } = jobs[i];
      const feed = outlet.feeds[feedIndex];
      const prev = opts.previous[feed.url];
      const h: FeedHealth = {
        url: feed.url, outlet: outlet.id, ok: false, status: null, error: null, items: 0,
        newest: prev?.newest ?? null, checked: opts.now, etag: prev?.etag ?? null, lastModified: prev?.lastModified ?? null,
      };
      try {
        const u = new URL(feed.url);
        if (!rules.allow(u.pathname + u.search)) throw new Error('robots.txt asks apps not to read this feed');
        const headers: Record<string, string> = {
          'User-Agent': settings.user_agent,
          Accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.9, */*;q=0.5',
        };
        if (prev?.ok && prev.etag) headers['If-None-Match'] = prev.etag;
        if (prev?.ok && prev.lastModified) headers['If-Modified-Since'] = prev.lastModified;
        const get = () => doFetch(feed.url, { headers, redirect: 'follow', signal: AbortSignal.timeout(settings.timeout_seconds * 1000) });
        let res: Response;
        try {
          res = await get();
        } catch (e) {
          // One retry for network hiccups (not for timeouts or HTTP errors).
          if (e instanceof Error && e.name === 'TimeoutError') throw e;
          await sleep(opts.retryDelayMs ?? 3000);
          res = await get();
        }
        h.status = res.status;
        if (res.status === 304) {
          h.ok = true;
        } else if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        } else {
          const xml = await res.text();
          const parsed = parseFeed(xml);
          h.etag = res.headers.get('etag');
          h.lastModified = res.headers.get('last-modified');
          const cap = feed.cap ?? settings.default_cap;
          let kept = 0;
          for (const raw of parsed.items) {
            if (kept >= cap) break;
            const s = normalizeItem(raw, outlet, feed, settings, cfg.paywall_rules, opts.now);
            if (typeof s === 'string') { skipped[s] = (skipped[s] ?? 0) + 1; continue; }
            h.newest = Math.max(h.newest ?? 0, s.published);
            if (!stories.has(s.id)) stories.set(s.id, s);
            kept++;
          }
          h.items = kept;
          h.ok = true;
        }
      } catch (e) {
        h.error = describeError(e);
        log(`  ✗ ${outlet.name}: ${feed.url}: ${h.error}`);
      }
      h.stale = h.newest != null && opts.now - h.newest > settings.stale_days * 86400_000;
      health[feed.url] = h;
      if (i < jobs.length - 1) {
        const delay = Math.max(outlet.crawl_delay ?? 0, rules.crawlDelay ?? 0, 1) * 1000;
        await sleep(delay);
      }
    }
  }

  // Visit several websites at once, but never the same website twice at once.
  const hosts = [...byHost.entries()];
  const limit = opts.hostConcurrency ?? 8;
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, hosts.length) }, async () => {
    while (next < hosts.length) {
      const [host, jobs] = hosts[next++];
      await doHost(host, jobs);
    }
  }));

  return { stories: [...stories.values()], health, skipped };
}
