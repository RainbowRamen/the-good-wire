// Personal filtering and ranking. Runs on each device, using that person's settings.
import type { Lean, OutletInfo, OutletRegion, Story, Topic, Category } from './types.ts';
import { groupStories, type StoryGroup } from './group.ts';
import { fold } from './text.ts';
import type { Place } from './places.ts';

export interface Prefs {
  town: string;
  calm: boolean;
  goodLevel: number;          // 0 (no extra good news) .. 1 (lots)
  reduceCeleb: boolean;
  leans: Lean[];              // leans to show
  regions: OutletRegion[];    // outlet regions to show (nz, au, world)
  mutedTopics: string[];      // category ids or free words, e.g. 'sport', 'rugby'
  mutedOutlets: string[];
  interests: Topic[];         // interest topics to show
  hidePaywalled: boolean;     // hide stories only from outlets that may need a subscription
  homePlace: Place | null;    // a searched place as the home spot (overrides town)
  places: Place[];            // other places saved on the Weather page
}

export const DEFAULT_PREFS: Prefs = {
  town: 'woodend',
  calm: false,
  goodLevel: 0.6,
  reduceCeleb: true,
  leans: ['left', 'centre', 'right', 'unrated'],
  regions: ['nz', 'au', 'world'],
  mutedTopics: [],
  mutedOutlets: [],
  interests: ['ai', 'tech', 'maker', 'space', 'science', 'health', 'games', 'indie', 'boardgames'],
  hidePaywalled: true,
  homePlace: null,
  places: [],
};

export type OutletMap = Record<string, OutletInfo>;

/** Removes stories this person has muted or filtered out. */
export function filterStories(stories: Story[], prefs: Prefs, outlets: OutletMap): Story[] {
  const words = prefs.mutedTopics.map((w) => fold(w)).filter(Boolean);
  return stories.filter((s) => {
    const o = outlets[s.outlet];
    if (!o || !o.enabled) return false;
    if (prefs.mutedOutlets.includes(s.outlet)) return false;
    if (!prefs.leans.includes(o.lean)) return false;
    if (!prefs.regions.includes(o.region) && s.section !== 'interests' && s.section !== 'goodnews') return false;
    if (s.section === 'interests' && s.topic && !prefs.interests.includes(s.topic)) return false;
    if (words.length) {
      const text = ` ${fold(s.title)} `;
      for (const w of words) {
        if ((s.categories as string[]).includes(w)) return false;
        if (text.includes(` ${w} `)) return false;
      }
    }
    return true;
  });
}

export interface RankContext {
  now: number;
  localRegions?: string[]; // the person's region + district, for "is it local"
  boost?: string[];        // regions to lift (e.g. the person's own district on the Local page)
}

/** Higher is better. */
export function scoreGroup(g: StoryGroup, prefs: Prefs, ctx: RankContext): number {
  const s = g.lead;
  const ageH = Math.max(0, (ctx.now - g.published) / 3600_000);
  const recency = Math.exp(-ageH / 16);
  const coverage = Math.log2(1 + g.outlets.length);
  const good = Math.max(...g.stories.map((x) => x.good));
  const distress = Math.max(...g.stories.map((x) => x.distress));
  const celeb = g.stories.some((x) => x.celeb);
  const isLocal = !!ctx.localRegions?.some((r) => g.stories.some((x) => x.regions.includes(r)));
  const major = g.outlets.length >= 4;

  let score = recency * (1 + 0.6 * coverage);
  score += prefs.goodLevel * (good - 0.3) * 1.2;
  if (prefs.reduceCeleb && celeb) score -= 0.7;
  if (prefs.calm && distress >= 0.4 && !major && !isLocal) score -= 1.0 * distress + 0.3;
  if (s.paywall === 'maybe') score -= 0.15;
  if (ctx.boost?.some((r) => g.stories.some((x) => x.regions.includes(r)))) score += 0.5;
  return score;
}

export function rankGroups(groups: StoryGroup[], prefs: Prefs, ctx: RankContext): StoryGroup[] {
  return groups
    .map((g) => ({ g, sc: scoreGroup(g, prefs, ctx) }))
    .sort((a, b) => b.sc - a.sc || b.g.published - a.g.published)
    .map((x) => x.g);
}

/**
 * Paywalls: a story covered by a free outlet always leads with the free version (see group.ts).
 * With hidePaywalled on, a story that no free outlet covers is left out altogether.
 */
export function dropPaywalled(groups: StoryGroup[], prefs: Prefs): StoryGroup[] {
  return prefs.hidePaywalled ? groups.filter((g) => g.stories.some((s) => s.paywall !== 'maybe')) : groups;
}

/** Filter, group and rank in one go. */
export function prepare(stories: Story[], prefs: Prefs, outlets: OutletMap, ctx: RankContext): StoryGroup[] {
  return rankGroups(dropPaywalled(groupStories(filterStories(stories, prefs, outlets)), prefs), prefs, ctx);
}

/** In calm mode, should this story's photo be hidden? */
export function hideImage(g: StoryGroup, prefs: Prefs): boolean {
  return prefs.calm && Math.max(...g.stories.map((x) => x.distress)) >= 0.4;
}

export function hasCategory(s: Story, c: Category): boolean {
  return s.categories.includes(c);
}
