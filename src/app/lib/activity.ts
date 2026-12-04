// How good the weather is for running, walking, cycling and gardening.
// Each daylight hour gets a score out of 10 from rain, wind, feels-like temperature and UV;
// a day's rating is its best two-hour window. Plain rules, no AI, easy to tune below.
import type { Hour } from './weather.ts';
import { localTime } from './weather.ts';

export type ActivityId = 'run' | 'walk' | 'cycle' | 'garden';

interface Rules {
  name: string; icon: string;
  comfy: [number, number];        // feels-like °C that's comfortable
  rain: number;                   // how much rain matters (1 = normal)
  wind: [number, number, number]; // km/h where wind starts to matter, gets hard, gets bad
  uv: number;                     // how much strong sun matters
}

export const ACTIVITIES: Record<ActivityId, Rules> = {
  run:    { name: 'Running',   icon: 'run',    comfy: [6, 18],  rain: 0.9, wind: [25, 35, 45], uv: 1.2 },
  walk:   { name: 'Walking',   icon: 'walk',   comfy: [10, 24], rain: 1.1, wind: [30, 40, 55], uv: 1 },
  cycle:  { name: 'Cycling',   icon: 'bike',   comfy: [12, 24], rain: 1.3, wind: [18, 28, 38], uv: 1 },
  garden: { name: 'Gardening', icon: 'garden', comfy: [12, 25], rain: 1.1, wind: [28, 38, 50], uv: 1.3 },
};
export const ACTIVITY_IDS = Object.keys(ACTIVITIES) as ActivityId[];

/** One hour's score out of 10, and the main thing holding it back. */
export function rateHour(h: Hour, id: ActivityId): { score: number; why: string } {
  const a = ACTIVITIES[id];
  const hits: [number, string][] = [];
  if (h.code >= 95) hits.push([10, 'Thunderstorms']);
  // Rain: what's expected to fall matters more than the chance of it.
  const wet = h.mm >= 2 ? 6 : h.mm >= 0.5 ? 3.5 : h.rain >= 60 ? 2 : h.rain >= 30 ? 1 : 0;
  if (wet) hits.push([wet * a.rain, h.mm >= 0.5 ? 'Rain' : 'Chance of rain']);
  // Wind: steady wind or gusts, whichever is worse (gusts count for about two-thirds).
  const w = Math.max(h.wind, h.gust * 0.65);
  const [w1, w2, w3] = a.wind;
  const blow = w >= w3 ? 6 : w >= w2 ? 3.5 : w >= w1 ? 1.5 : 0;
  if (blow) hits.push([blow, w >= w2 ? 'Strong wind' : 'Breezy']);
  // Temperature: half a point for each degree outside the comfortable range.
  const [lo, hi] = a.comfy;
  if (h.feels < lo) hits.push([Math.min(6, (lo - h.feels) * 0.5), 'Cold']);
  if (h.feels > hi) hits.push([Math.min(7, (h.feels - hi) * 0.5 + (h.feels > 30 ? 2 : 0)), 'Hot']);
  // Strong sun (NZ SunSmart: very high from 8).
  const sun = h.uv >= 8 ? 1.5 : h.uv >= 6 ? 0.5 : 0;
  if (sun) hits.push([sun * a.uv, 'Strong sun']);
  const lost = hits.reduce((t, [p]) => t + p, 0);
  hits.sort((x, y) => y[0] - x[0]);
  return { score: Math.max(0, Math.min(10, 10 - lost)), why: hits[0]?.[0] >= 1 ? hits[0][1] : '' };
}

export type RatingWord = 'Great' | 'Good' | 'Fair' | 'Poor';
export interface Rating {
  id: ActivityId; name: string; icon: string;
  score: number;      // 0–10, the best two-hour window
  word: RatingWord;
  level: 1 | 2 | 3 | 4;
  best: string;       // "7–9 am"
  why: string;        // the main thing holding it back in that window, or ''
}

const word = (s: number): [RatingWord, 1 | 2 | 3 | 4] => (s >= 8 ? ['Great', 4] : s >= 6 ? ['Good', 3] : s >= 4 ? ['Fair', 2] : ['Poor', 1]);

function span(from: string, to: string): string {
  const a = localTime(from), b = localTime(to);
  const [ah, ap] = a.split(' '), [bh, bp] = b.split(' ');
  return ap === bp ? `${ah}–${bh} ${bp}` : `${a}–${b}`;
}

/** The best two daylight hours of the given hours for an activity. Null when fewer than two daylight hours are left. */
export function rateActivity(hours: Hour[], id: ActivityId): Rating | null {
  const day = hours.filter((h) => h.isDay);
  if (day.length < 2) return null;
  let bestI = -1, bestS = -1;
  const scored = day.map((h) => rateHour(h, id));
  for (let i = 0; i + 1 < day.length; i++) {
    // Only next-door hours make a window.
    if (Number(day[i + 1].time.slice(11, 13)) !== Number(day[i].time.slice(11, 13)) + 1) continue;
    const s = (scored[i].score + scored[i + 1].score) / 2;
    if (s > bestS + 0.01) { bestS = s; bestI = i; }
  }
  if (bestI < 0) return null;
  const end = day[bestI + 1].time.slice(0, 11) + String(Number(day[bestI + 1].time.slice(11, 13)) + 1).padStart(2, '0') + ':00';
  const [w, level] = word(bestS);
  const why = scored[bestI].why || scored[bestI + 1].why;
  const a = ACTIVITIES[id];
  return { id, name: a.name, icon: a.icon, score: Math.round(bestS * 10) / 10, word: w, level, best: span(day[bestI].time, end), why };
}

export function rateAll(hours: Hour[]): Rating[] {
  return ACTIVITY_IDS.map((id) => rateActivity(hours, id)).filter((r): r is Rating => !!r);
}
