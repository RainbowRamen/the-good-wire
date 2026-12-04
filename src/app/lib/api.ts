// Talking to the server.
import type { Alert, FeedHealth, StatusInfo, Story } from '../../shared/types.ts';

async function get<T>(path: string): Promise<T> {
  const r = await fetch(path, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`Server said ${r.status}`);
  return r.json() as Promise<T>;
}

export interface HomeData {
  nz: Story[]; world: Story[]; australia: Story[]; goodnews: Story[]; interests: Story[]; opinion: Story[]; reads: Story[]; local: Story[];
  status: StatusInfo;
}

export const api = {
  home: (region: string) => get<HomeData>(`/api/home?region=${encodeURIComponent(region)}`),
  section: (section: string, hours: number, limit = 300) => get<{ stories: Story[] }>(`/api/stories?section=${section}&hours=${hours}&limit=${limit}`).then((r) => r.stories),
  local: (region: string, hours: number) => get<{ stories: Story[] }>(`/api/stories?section=local&region=${encodeURIComponent(region)}&hours=${hours}&limit=300`).then((r) => r.stories),
  search: (q: string) => get<{ stories: Story[] }>(`/api/search?q=${encodeURIComponent(q)}`).then((r) => r.stories),
  alerts: () => get<{ alerts: Alert[] }>('/api/alerts').then((r) => r.alerts),
  status: () => get<StatusInfo>('/api/status'),
  feeds: () => get<{ feeds: FeedHealth[]; usage?: { readsToday: number; readLimit: number } }>('/api/feeds'),
  refresh: async () => {
    const r = await fetch('/api/refresh', { method: 'POST' });
    return (await r.json()) as StatusInfo & { result: 'started' | 'recent' | 'unavailable' | 'failed' };
  },
};
