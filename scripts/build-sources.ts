// Reads sources.yaml, checks it, and writes the outlet list the app and server use.
// Run with: npm run sources
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { validateSources, toOutletInfo } from '../src/shared/sources.ts';
import type { SourcesConfig } from '../src/shared/types.ts';

const raw = parse(readFileSync(new URL('../sources.yaml', import.meta.url), 'utf8'));
const problems = validateSources(raw);
if (problems.length) {
  console.error('\nsources.yaml has problems:\n' + problems.map((p) => '  • ' + p).join('\n') + '\n');
  process.exit(1);
}
const cfg = raw as SourcesConfig;
const out = { outlets: cfg.outlets.map(toOutletInfo) };
writeFileSync(new URL('../src/shared/sources.generated.json', import.meta.url), JSON.stringify(out, null, 1));
const on = cfg.outlets.filter((o) => o.enabled);
console.log(`sources.yaml OK: ${on.length} outlets on (${on.reduce((n, o) => n + o.feeds.length, 0)} feeds), ${cfg.outlets.length - on.length} off.`);
