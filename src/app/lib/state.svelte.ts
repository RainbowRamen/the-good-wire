// App state. Everything personal is saved on this device only (localStorage). No logins.
import { DEFAULT_PREFS, type OutletMap, type Prefs } from '../../shared/rank.ts';
import type { Alert, OutletInfo, StatusInfo, Story } from '../../shared/types.ts';
import gen from '../../shared/sources.generated.json';
import { homeTown } from '../../shared/places.ts';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const v = JSON.parse(raw);
    return typeof fallback === 'object' && !Array.isArray(fallback) ? { ...fallback, ...v } : v;
  } catch {
    return structuredClone(fallback);
  }
}
function save(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or private mode */ }
}

export const outlets: OutletMap = Object.fromEntries((gen.outlets as OutletInfo[]).map((o) => [o.id, o]));
export const outletName = (id: string) => outlets[id]?.name ?? id;

export interface SavedItem { story: Story; savedAt: number }

export const app = $state({
  prefs: load<Prefs>('gw.prefs', DEFAULT_PREFS),
  saved: load<SavedItem[]>('gw.saved', []),
  welcomed: load<boolean>('gw.welcomed', false),
  route: location.hash.replace(/^#\/?/, '') || 'today',
  status: null as StatusInfo | null,
  alerts: [] as Alert[],
  toast: null as null | { msg: string; undo?: () => void },
  sheet: null as null | { stories: Story[] },
  refreshing: false,
  dataVersion: 0, // bumps when new news arrives, so pages reload
});

$effect.root(() => {
  $effect(() => save('gw.prefs', $state.snapshot(app.prefs)));
  $effect(() => save('gw.saved', $state.snapshot(app.saved)));
  $effect(() => save('gw.welcomed', app.welcomed));
});

window.addEventListener('hashchange', () => {
  app.route = location.hash.replace(/^#\/?/, '') || 'today';
  window.scrollTo({ top: 0 });
});

export function go(route: string) {
  location.hash = '#/' + route;
}

export const town = () => homeTown(app.prefs.town, app.prefs.homePlace);

export function isSaved(id: string) {
  return app.saved.some((s) => s.story.id === id);
}
export function toggleSaved(story: Story) {
  const i = app.saved.findIndex((s) => s.story.id === story.id);
  if (i >= 0) {
    const [item] = app.saved.splice(i, 1);
    toast('Removed from Saved', () => app.saved.splice(Math.min(i, app.saved.length), 0, item));
  }
  else { app.saved.unshift({ story: $state.snapshot(story) as Story, savedAt: Date.now() }); toast('Saved for later'); }
}

let toastTimer: ReturnType<typeof setTimeout> | undefined;
/** A short message at the bottom of the screen. With `undo`, it shows an Undo button for 5 seconds. */
export function toast(msg: string, undo?: () => void) {
  app.toast = { msg, undo };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (app.toast = null), undo ? 5000 : 3200);
}
export function undoToast() {
  app.toast?.undo?.();
  app.toast = null;
}

export function openSheet(stories: Story[]) {
  app.sheet = { stories };
}
