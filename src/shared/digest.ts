// The short morning digest at the top of Today: five one-line items, no AI.
import type { StoryGroup } from './group.ts';

export interface DigestItem { label: string; group: StoryGroup }

export interface DigestInput {
  nz: StoryGroup[];       // ranked
  local: StoryGroup[];    // ranked
  world: StoryGroup[];    // ranked
  good: StoryGroup[];     // ranked good news
}

/** Picks: the top two national stories, the top local, the top world, and one good-news story. */
export function buildDigest(input: DigestInput): DigestItem[] {
  const used = new Set<string>();
  const items: DigestItem[] = [];
  const take = (label: string, list: StoryGroup[], n = 1) => {
    for (const g of list) {
      if (n <= 0) break;
      if (g.stories.some((s) => used.has(s.id))) continue;
      g.stories.forEach((s) => used.add(s.id));
      items.push({ label, group: g });
      n--;
    }
  };
  take('New Zealand', input.nz, 2);
  take('Local', input.local, 1);
  take('World', input.world, 1);
  take('Good news', input.good, 1);
  return items;
}

/** The digest is open in the morning and folded away from midday (NZ time). */
export function digestOpenByDefault(now: Date): boolean {
  const hour = Number(new Intl.DateTimeFormat('en-NZ', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Pacific/Auckland' }).format(now));
  return hour < 12;
}
