// One-time Cloudflare setup. Run after `npx wrangler login`:
//   node scripts/setup-cloudflare.ts
// It creates the database (if needed), writes its id into wrangler.toml, and sets up its tables.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const PLACEHOLDER = '00000000-0000-0000-0000-000000000000';
const wrangler = (args: string[]) =>
  execFileSync(process.execPath, ['node_modules/wrangler/bin/wrangler.js', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

function step(msg: string) { console.log(`\n▸ ${msg}`); }

step('Checking you are signed in to Cloudflare…');
try {
  const who = wrangler(['whoami']);
  if (/not authenticated/i.test(who)) throw new Error();
  console.log('  Signed in.');
} catch {
  console.log('  Not signed in. Run:  npx wrangler login   then run this again.');
  process.exit(1);
}

let toml = readFileSync('wrangler.toml', 'utf8');
if (toml.includes(PLACEHOLDER)) {
  step('Creating the database "good-wire"…');
  let id = '';
  try {
    const out = wrangler(['d1', 'create', 'good-wire']);
    id = out.match(/database_id["\s=:]+"?([0-9a-f-]{36})/i)?.[1] ?? '';
  } catch (e) {
    // Already exists: look it up instead.
    const msg = String((e as { stderr?: string }).stderr ?? e);
    if (!/already exists/i.test(msg)) { console.error(msg); process.exit(1); }
  }
  if (!id) {
    const list = JSON.parse(wrangler(['d1', 'list', '--json'])) as { name: string; uuid: string }[];
    id = list.find((d) => d.name === 'good-wire')?.uuid ?? '';
  }
  if (!id) { console.error('  Could not find the database id. See docs/deploying.md, step 4.'); process.exit(1); }
  toml = toml.replace(PLACEHOLDER, id);
  writeFileSync('wrangler.toml', toml);
  console.log(`  Database id ${id} saved in wrangler.toml.`);
} else {
  step('Database id is already in wrangler.toml.');
}

step('Setting up the database tables…');
console.log(wrangler(['d1', 'migrations', 'apply', 'good-wire', '--remote']).split('\n').slice(-6).join('\n'));

step('Done. Next: follow docs/deploying.md from step 5 (GitHub secrets).');
