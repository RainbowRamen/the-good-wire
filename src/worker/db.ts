// Database queries used by the server.
import type { Alert, FeedHealth, Section, Story } from '../shared/types.ts';
import { SECTIONS } from '../shared/types.ts';

export interface Row {
  id: string; url: string; title: string; snippet: string; image: string | null; outlet: string; published: number;
  section: string; topic: string | null; regions: string; categories: string; paywall: string; good: number; distress: number; celeb: number;
}

/** Rows read by this copy of the server since its last save, to compare with the free daily limit. */
export const usage = { reads: 0, flushed: Date.now() };
const counted = <T>(r: D1Result<T>): T[] => { usage.reads += r.meta?.rows_read ?? r.results.length; return r.results; };

const COLS = 's.id, s.url, s.title, s.snippet, s.image, s.outlet, s.published, s.section, s.topic, s.regions, s.categories, s.paywall, s.good, s.distress, s.celeb';

export function rowToStory(r: Row): Story {
  return {
    id: r.id, url: r.url, title: r.title, snippet: r.snippet, image: r.image, outlet: r.outlet, published: r.published,
    section: r.section as Section, topic: (r.topic as Story['topic']) ?? null,
    regions: r.regions ? r.regions.split(',') : [], categories: (r.categories ? r.categories.split(',') : []) as Story['categories'],
    paywall: r.paywall === 'maybe' ? 'maybe' : 'free', good: r.good, distress: r.distress, celeb: !!r.celeb,
  };
}

export async function storiesBySection(db: D1Database, section: Section, since: number, limit: number): Promise<Story[]> {
  return counted(await db.prepare(`SELECT ${COLS} FROM stories s WHERE s.section = ? AND s.published >= ? ORDER BY s.published DESC LIMIT ?`)
    .bind(section, since, limit).all<Row>()).map(rowToStory);
}

export async function storiesByRegion(db: D1Database, region: string, since: number, limit: number): Promise<Story[]> {
  return counted(await db.prepare(`SELECT ${COLS} FROM story_regions r JOIN stories s ON s.id = r.story_id WHERE r.region = ? AND r.published >= ? ORDER BY r.published DESC LIMIT ?`)
    .bind(region, since, limit).all<Row>()).map(rowToStory);
}

/** Turns what someone typed into a safe full-text query: every word must appear, last word can be partial. */
export function ftsQuery(input: string): string | null {
  const words = input.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.slice(0, 8) ?? [];
  if (!words.length) return null;
  return words.map((w, i) => `"${w}"${i === words.length - 1 && w.length >= 2 ? '*' : ''}`).join(' ');
}

export async function search(db: D1Database, q: string, limit = 60): Promise<Story[]> {
  const fts = ftsQuery(q);
  if (!fts) return [];
  return counted(await db.prepare(`SELECT ${COLS} FROM stories_fts f JOIN stories s ON s.rowid = f.rowid WHERE stories_fts MATCH ? ORDER BY f.rank LIMIT ?`)
    .bind(fts, limit).all<Row>()).map(rowToStory);
}

export async function getMeta(db: D1Database, key: string): Promise<string | null> {
  usage.reads += 1;
  const r = await db.prepare('SELECT value FROM meta WHERE key = ?').bind(key).first<{ value: string }>();
  return r?.value ?? null;
}

export async function setMeta(db: D1Database, key: string, value: string): Promise<void> {
  await db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, value).run();
}

export async function feedHealth(db: D1Database): Promise<FeedHealth[]> {
  const raw = await getMeta(db, 'feed_state');
  return raw ? Object.values(JSON.parse(raw) as Record<string, FeedHealth>) : [];
}

export async function currentAlerts(db: D1Database, now: number): Promise<Alert[]> {
  return counted(await db.prepare('SELECT data FROM alerts WHERE expires IS NULL OR expires > ?').bind(now).all<{ data: string }>()).map((r) => JSON.parse(r.data) as Alert);
}

/** Replaces all alerts from one source in a single transaction. */
export async function replaceAlerts(db: D1Database, source: string, alerts: Alert[], now: number): Promise<void> {
  const stmts = [db.prepare('DELETE FROM alerts WHERE source = ?').bind(source)];
  for (const a of alerts) {
    stmts.push(db.prepare('INSERT OR REPLACE INTO alerts (id, source, data, expires, updated) VALUES (?, ?, ?, ?, ?)').bind(a.id, source, JSON.stringify(a), a.expires, now));
  }
  await db.batch(stmts);
}

export const isSection = (s: string | null): s is Section => !!s && (SECTIONS as string[]).includes(s);

/** The free plan resets at midnight UTC, so usage is kept per UTC day. */
export const usageKey = (now: number) => 'reads:' + new Date(now).toISOString().slice(0, 10);

/** Adds this server copy's count to today's total (one small write). */
export async function flushUsage(db: D1Database, now: number): Promise<void> {
  const n = usage.reads;
  if (!n) return;
  usage.reads = 0;
  usage.flushed = now;
  await db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + excluded.value')
    .bind(usageKey(now), String(n)).run();
}

export async function readsToday(db: D1Database, now: number): Promise<number> {
  return Number(await getMeta(db, usageKey(now))) + usage.reads;
}
