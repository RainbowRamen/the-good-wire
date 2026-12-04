// Builds the SQL that saves a fetch run into the database.
import type { FeedHealth, Story } from '../shared/types.ts';

const q = (v: string | null | undefined) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`);
const n = (v: number) => (Number.isFinite(v) ? String(v) : '0');

export interface IngestOptions {
  now: number;
  keepDays: number;
  feedState: Record<string, FeedHealth>;
}

export function buildIngestSql(stories: Story[], opts: IngestOptions): string {
  const out: string[] = [];
  const CHUNK = 40;
  for (let i = 0; i < stories.length; i += CHUNK) {
    const rows = stories.slice(i, i + CHUNK).map((s) =>
      `(${q(s.id)},${q(s.url)},${q(s.title)},${q(s.snippet)},${q(s.image)},${q(s.outlet)},${n(s.published)},${q(s.section)},${q(s.topic)},${q(s.regions.join(','))},${q(s.categories.join(','))},${q(s.paywall)},${n(s.good)},${n(s.distress)},${s.celeb ? 1 : 0},${n(opts.now)})`,
    );
    out.push(`INSERT INTO stories (id,url,title,snippet,image,outlet,published,section,topic,regions,categories,paywall,good,distress,celeb,added) VALUES\n${rows.join(',\n')}\nON CONFLICT(id) DO NOTHING;`);
  }
  const regionRows = stories.flatMap((s) => s.regions.map((r) => `(${q(s.id)},${q(r)},${n(s.published)})`));
  for (let i = 0; i < regionRows.length; i += 100) {
    out.push(`INSERT OR IGNORE INTO story_regions (story_id,region,published) VALUES ${regionRows.slice(i, i + 100).join(',')};`);
  }
  const cutoff = opts.now - opts.keepDays * 86400_000;
  out.push(`DELETE FROM stories WHERE published < ${cutoff};`);
  out.push(`DELETE FROM story_regions WHERE published < ${cutoff};`);
  const meta = (k: string, v: string) => `INSERT INTO meta (key,value) VALUES (${q(k)},${q(v)}) ON CONFLICT(key) DO UPDATE SET value=excluded.value;`;
  out.push(meta('feed_state', JSON.stringify(opts.feedState)));
  out.push(meta('last_updated', String(opts.now)));
  return out.join('\n') + '\n';
}
