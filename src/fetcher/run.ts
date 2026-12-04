// The hourly job: read all feeds and save new stories.
//   npm run fetch                 → dry run, writes tmp/stories.json and tmp/ingest.sql
//   npm run fetch -- --target=local   → saves into the local development database
//   npm run fetch -- --target=remote  → saves into the live Cloudflare database (used by GitHub)
//   add --only=rnz,odt to fetch just some outlets
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { validateSources } from '../shared/sources.ts';
import type { FeedHealth, SourcesConfig } from '../shared/types.ts';
import { collect } from './collect.ts';
import { buildIngestSql } from './sql.ts';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const target: 'dry' | 'local' | 'remote' = args.target ?? 'dry';
const only = args.only ? String(args.only).split(',') : undefined;

const raw = parse(readFileSync(new URL('../../sources.yaml', import.meta.url), 'utf8'));
const problems = validateSources(raw);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const cfg = raw as SourcesConfig;

mkdirSync('tmp', { recursive: true });

function wrangler(argsList: string[]): string {
  // Run wrangler with Node directly (no shell), so arguments with spaces and quotes pass through intact on every system.
  return execFileSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', ...argsList], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 64 * 1024 * 1024 });
}

function loadPrevious(): Record<string, FeedHealth> {
  try {
    if (target === 'dry') return existsSync('tmp/feed-state.json') ? JSON.parse(readFileSync('tmp/feed-state.json', 'utf8')) : {};
    const out = wrangler(['d1', 'execute', 'good-wire', `--${target}`, '--json', '--command', "SELECT value FROM meta WHERE key='feed_state'"]);
    const rows = JSON.parse(out)[0]?.results ?? [];
    return rows.length ? JSON.parse(rows[0].value) : {};
  } catch (e) {
    console.warn('Could not read previous feed state; fetching everything fresh.', (e as Error).message);
    return {};
  }
}

const started = Date.now();
const previous = loadPrevious();
console.log(`Fetching feeds (${target})…`);
const result = await collect(cfg, { now: started, previous, only, log: console.log });

// Keep health for feeds we didn't touch this time (e.g. --only).
const feedState = { ...previous, ...result.health };
for (const url of Object.keys(feedState)) {
  if (!cfg.outlets.some((o) => o.enabled && o.feeds.some((f) => f.url === url))) delete feedState[url];
}

const sql = buildIngestSql(result.stories, { now: started, keepDays: cfg.settings.keep_days, feedState });
writeFileSync('tmp/stories.json', JSON.stringify(result.stories, null, 1));
writeFileSync('tmp/ingest.sql', sql);

const feeds = Object.values(result.health);
const ok = feeds.filter((f) => f.ok).length;
console.log(`\n${ok}/${feeds.length} feeds OK · ${result.stories.length} stories · skipped: ${JSON.stringify(result.skipped)} · ${((Date.now() - started) / 1000).toFixed(0)} s`);

if (target === 'dry') {
  writeFileSync('tmp/feed-state.json', JSON.stringify(feedState, null, 1));
  console.log('Dry run: wrote tmp/stories.json and tmp/ingest.sql');
} else {
  wrangler(['d1', 'execute', 'good-wire', `--${target}`, '--yes', '--file', 'tmp/ingest.sql']);
  console.log(`Saved to the ${target} database.`);
}
// Fail the job (so GitHub shows a red cross) only if almost everything failed.
if (feeds.length > 0 && ok < feeds.length * 0.5) process.exit(2);
