// Turns the server's story lists into this person's grouped, ranked sections.
import type { Story } from '../../shared/types.ts';
import { prepare, type Prefs, type RankContext } from '../../shared/rank.ts';
import { groupStories, type StoryGroup } from '../../shared/group.ts';
import { homeTown } from '../../shared/places.ts';
import { buildDigest } from '../../shared/digest.ts';
import { outlets } from './state.svelte.ts';

export function ctxFor(prefs: Prefs): RankContext {
  const t = homeTown(prefs.town, prefs.homePlace);
  return { now: Date.now(), localRegions: [t.region, t.district] };
}

export function rank(stories: Story[], prefs: Prefs, extra: Partial<RankContext> = {}): StoryGroup[] {
  return prepare(stories, prefs, outlets, { ...ctxFor(prefs), ...extra });
}

export function localGroups(stories: Story[], prefs: Prefs): StoryGroup[] {
  const t = homeTown(prefs.town, prefs.homePlace);
  return rank(stories, prefs, { boost: [t.district] });
}

/** Good news: dedicated good-news sources plus clearly uplifting NZ stories. More with a higher slider. */
export function goodGroups(sources: Story[], nzAndLocal: Story[], prefs: Prefs, limit?: number): StoryGroup[] {
  const uplifting = nzAndLocal.filter((s) => s.good >= 0.65 && s.distress < 0.2);
  const ranked = rank([...uplifting, ...sources], { ...prefs, goodLevel: 1, calm: true });
  return ranked.slice(0, limit ?? 3 + Math.round(prefs.goodLevel * 5));
}

export function groupOnly(stories: Story[]): StoryGroup[] {
  return groupStories(stories).sort((a, b) => b.published - a.published);
}

/** Today's digest, built the same way wherever it's needed (Today and the desktop column). */
export function homeDigest(h: { nz: Story[]; local: Story[]; world: Story[]; goodnews: Story[] }, prefs: Prefs) {
  return buildDigest({
    nz: rank(h.nz, prefs),
    local: localGroups(h.local, prefs),
    world: rank(h.world, prefs),
    good: goodGroups(h.goodnews, [...h.nz, ...h.local], prefs),
  });
}

/** Leaves out stories already shown in the digest, so nothing appears twice on Today. */
export function without(groups: StoryGroup[], shown: Set<string>): StoryGroup[] {
  return groups.filter((g) => !g.stories.some((s) => shown.has(s.id)));
}
export const digestIds = (items: { group: StoryGroup }[]) => new Set(items.flatMap((i) => i.group.stories.map((s) => s.id)));
