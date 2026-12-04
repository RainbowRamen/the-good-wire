import type { OutletConfig, Story, SourcesSettings } from '../src/shared/types.ts';
import gen from '../src/shared/sources.generated.json' with { type: 'json' };
import type { OutletMap } from '../src/shared/rank.ts';

export const NOW = Date.parse('2026-12-05T00:00:00Z');

export const SETTINGS: SourcesSettings = {
  user_agent: 'TheGoodWire/test', keep_days: 30, default_cap: 40, timeout_seconds: 5, stale_days: 14, snippet_chars: 200,
};

export function outlet(over: Partial<OutletConfig> = {}): OutletConfig {
  return {
    id: 'test', name: 'Test News', homepage: 'https://example.co.nz', region: 'nz', type: 'mainstream', paywall: 'free',
    lean: 'centre', lean_basis: 'test', lean_note: 'test', enabled: true,
    feeds: [{ url: 'https://example.co.nz/rss', section: 'nz' }], ...over,
  };
}

let n = 0;
export function story(over: Partial<Story> = {}): Story {
  n++;
  return {
    id: 's' + n, url: `https://example.co.nz/${n}`, title: 'Headline ' + n, snippet: '', image: null, outlet: 'rnz',
    published: NOW - 3600_000, section: 'nz', topic: null, regions: [], categories: [], paywall: 'free',
    good: 0.3, distress: 0, celeb: false, ...over,
  };
}

export const OUTLETS: OutletMap = Object.fromEntries(gen.outlets.map((o) => [o.id, o])) as OutletMap;
