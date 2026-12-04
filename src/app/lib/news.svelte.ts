// Loading news and alerts, and the refresh button.
import { api, type HomeData } from './api.ts';
import { app, toast, town } from './state.svelte.ts';
import { clock } from './format.ts';

export const news = $state({
  home: null as HomeData | null,
  loading: false,
  error: null as string | null,
});

export async function loadHome(): Promise<void> {
  news.loading = true;
  news.error = null;
  try {
    const data = await api.home(town().region);
    news.home = data;
    app.status = data.status;
  } catch {
    news.error = "Couldn't reach the news server. Check your connection and try again.";
  } finally {
    news.loading = false;
  }
}

export async function loadAlerts(): Promise<void> {
  try { app.alerts = await api.alerts(); } catch { /* keep the last alerts we had */ }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The ↻ button: asks the server to fetch the latest news, then reloads when it arrives. */
export async function refresh(): Promise<void> {
  if (app.refreshing) return;
  app.refreshing = true;
  try {
    const before = app.status?.lastUpdated ?? 0;
    const r = await api.refresh().catch(() => null);
    loadAlerts();
    if (r?.result === 'started') {
      toast('Fetching the latest news… this takes about 2 minutes.');
      for (let i = 0; i < 15; i++) {
        await sleep(20_000);
        const s = await api.status().catch(() => null);
        if (s && (s.lastUpdated ?? 0) > before) { app.status = s; break; }
      }
    } else if (r?.result === 'recent' && r.lastUpdated) {
      toast(`Already up to date: news was fetched at ${clock(r.lastUpdated)}.`);
    }
    await loadHome();
    app.dataVersion++;
  } finally {
    app.refreshing = false;
  }
}
