// Friendly times and small display helpers (NZ English, NZ time).
const TZ = 'Pacific/Auckland';

export function ago(ms: number, now = Date.now()): string {
  const m = Math.round((now - ms) / 60_000);
  if (m < 2) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d === 1) return 'Yesterday';
  if (d < 7) return `${d} days ago`;
  return new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', timeZone: TZ }).format(ms);
}

export function clock(ms: number): string {
  return new Intl.DateTimeFormat('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: TZ }).format(ms).replace(' ', ' ').toLowerCase();
}

export function longDate(ms = Date.now()): string {
  return new Intl.DateTimeFormat('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(ms);
}

export function updatedLabel(ms: number | null | undefined, now = Date.now()): string {
  if (!ms) return 'Not updated yet';
  const sameDay = new Intl.DateTimeFormat('en-NZ', { dateStyle: 'short', timeZone: TZ });
  return sameDay.format(ms) === sameDay.format(now) ? `Updated ${clock(ms)}` : `Updated ${ago(ms, now).toLowerCase()}`;
}

/** A calm colour for an outlet's fallback tile, always the same for the same outlet. */
export function outletHue(id: string): number {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

export function initials(name: string): string {
  const words = name.replace(/^The\s+/i, '').split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 3);
  return words.slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export const LEAN_LABEL = { left: 'Left', centre: 'Centre', right: 'Right', unrated: 'Unrated' } as const;
export const TOPIC_LABEL: Record<string, string> = {
  ai: 'AI & robotics', tech: 'Tech', maker: 'Maker & 3D printing', space: 'Space & physics', science: 'Science',
  health: 'Health tech', games: 'PC & console', indie: 'Indie games', boardgames: 'Board & card',
};

/** Plain-English rating source: "MBFC, May 2026" becomes "Media Bias/Fact Check, May 2026". */
export const basisLabel = (b: string) => b.replace(/^MBFC\b/, 'Media Bias/Fact Check');
