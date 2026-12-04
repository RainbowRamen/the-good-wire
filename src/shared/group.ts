// Groups different outlets' coverage of the same event into one story.
import { fold } from './text.ts';
import type { Story } from './types.ts';

const STOP = new Set(('a an and are as at be been but by for from has have he her his how in into is it its new nz of on or our over says say said she than that the their them there they this to up was we were what when where which who why will with after before about amid against more most not no off out says report reports update live latest just could would should may can video watch photos year years day days week first last one two three').split(' '));

/** Important words of a headline, lightly stemmed. */
export function keyTokens(title: string): Set<string> {
  const out = new Set<string>();
  for (let w of fold(title).split(' ')) {
    if (w.length < 3 && !/^\d+$/.test(w)) continue;
    if (STOP.has(w)) continue;
    if (w.length > 4) w = w.replace(/(ings|ing|ers|ies|ied|ed|es|s)$/, '');
    out.add(w);
  }
  return out;
}

function similar(a: Set<string>, b: Set<string>): boolean {
  if (a.size < 2 || b.size < 2) return false;
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  const overlap = shared / Math.min(a.size, b.size);
  const jaccard = shared / (a.size + b.size - shared);
  return (shared >= 3 && overlap >= 0.5) || (shared >= 2 && jaccard >= 0.5);
}

export interface StoryGroup {
  id: string;           // id of the lead story
  lead: Story;          // the version to show (free first)
  stories: Story[];     // every version, lead first
  outlets: string[];    // distinct outlet ids
  published: number;    // newest time in the group
}

const MAX_GAP_MS = 36 * 3600_000;

/**
 * Groups stories whose headlines share enough key words within 36 hours.
 * `prefer` decides which version leads (lower is better); default: free, has image, newest.
 */
export function groupStories(stories: Story[], prefer?: (s: Story) => number): StoryGroup[] {
  const n = stories.length;
  const toks = stories.map((s) => keyTokens(s.title));
  const parent = stories.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  // Index by token to avoid comparing every pair.
  const byTok = new Map<string, number[]>();
  toks.forEach((set, i) => set.forEach((t) => { const l = byTok.get(t); if (l) l.push(i); else byTok.set(t, [i]); }));
  for (let i = 0; i < n; i++) {
    const seen = new Set<number>();
    for (const t of toks[i]) {
      const list = byTok.get(t)!;
      if (list.length > 60) continue; // very common word, not informative
      for (const j of list) {
        if (j <= i || seen.has(j)) continue;
        seen.add(j);
        if (Math.abs(stories[i].published - stories[j].published) > MAX_GAP_MS) continue;
        if (similar(toks[i], toks[j])) parent[find(j)] = find(i);
      }
    }
  }
  const buckets = new Map<number, Story[]>();
  stories.forEach((s, i) => { const r = find(i); const b = buckets.get(r); if (b) b.push(s); else buckets.set(r, [s]); });

  const rankFn = prefer ?? defaultPrefer;
  const groups: StoryGroup[] = [];
  for (const list of buckets.values()) {
    // One version per outlet: keep that outlet's preferred one.
    const perOutlet = new Map<string, Story>();
    for (const s of list) {
      const cur = perOutlet.get(s.outlet);
      if (!cur || rankFn(s) < rankFn(cur) || (rankFn(s) === rankFn(cur) && s.published > cur.published)) perOutlet.set(s.outlet, s);
    }
    const sorted = [...perOutlet.values()].sort((a, b) => rankFn(a) - rankFn(b) || b.published - a.published);
    groups.push({
      id: sorted[0].id,
      lead: sorted[0],
      stories: sorted,
      outlets: sorted.map((s) => s.outlet),
      published: Math.max(...sorted.map((s) => s.published)),
    });
  }
  return groups;
}

export function defaultPrefer(s: Story): number {
  return (s.paywall === 'maybe' ? 10 : 0) + (s.image ? 0 : 1);
}
