// Turns the server's story lists into this person's grouped, ranked sections.
import type { Story } from '../../shared/types.ts';
import { prepare, type Prefs, type RankContext } from '../../shared/rank.ts';
import { groupStories, type StoryGroup } from '../../shared/group.ts';
import { findTown } from '../../shared/places.ts';
import { outlets } from './state.svelte.ts';

export function ctxFor(prefs: Prefs): RankContext {
  const t = findTown(prefs.town);
  return { now: Date.now(), localRegions: [t.region, t.district] };
}

export function rank(stories: Story[], prefs: Prefs, extra: Partial<RankContext> = {}): StoryGroup[] {
  return prepare(stories, prefs, outlets, { ...ctxFor(prefs), ...extra });
}

export function localGroups(stories: Story[], prefs: Prefs): StoryGroup[] {
  const t = findTown(prefs.town);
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
