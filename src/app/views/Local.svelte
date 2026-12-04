<script lang="ts">
  // Local: your own region's news, nearby notices and official links.
  import { app, town } from '../lib/state.svelte.ts';
  import { api } from '../lib/api.ts';
  import { localGroups } from '../lib/derive.ts';
  import { REGIONS, DISTRICTS } from '../../shared/places.ts';
  import type { Story } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';
  import TownPicker from '../components/TownPicker.svelte';
  import StoryCard from '../components/StoryCard.svelte';
  import Icon from '../components/Icon.svelte';

  let stories = $state<Story[] | null>(null);
  let error = $state(false);
  const t = $derived(town());

  $effect(() => {
    const region = t.region;
    void app.dataVersion;
    stories = null; error = false;
    api.local(region, 24 * 7).then((s) => (stories = s)).catch(() => (error = true));
  });
  const groups = $derived(stories ? localGroups(stories, app.prefs) : []);

  // Official places to check that don't publish feeds.
  const LINKS: Record<string, { name: string; url: string }[]> = {
    canterbury: [
      { name: 'Canterbury Civil Defence', url: 'https://www.cdemcanterbury.govt.nz/' },
      { name: 'ECan river levels and flood warnings', url: 'https://www.ecan.govt.nz/data/riverflow/' },
    ],
    waimakariri: [{ name: 'Waimakariri District Council news and notices', url: 'https://www.waimakariri.govt.nz/' }],
    christchurch: [{ name: 'Christchurch City Council news', url: 'https://newsline.ccc.govt.nz/' }],
    selwyn: [{ name: 'Selwyn District Council', url: 'https://www.selwyn.govt.nz/' }],
    hurunui: [{ name: 'Hurunui District Council', url: 'https://www.hurunui.govt.nz/' }],
  };
  const links = $derived([
    ...(LINKS[t.district] ?? []),
    ...(LINKS[t.region] ?? []),
    { name: 'NZTA Journeys: roads and closures', url: 'https://www.journeys.nzta.govt.nz/traffic' },
    { name: 'National Emergency Management Agency', url: 'https://www.civildefence.govt.nz/' },
    { name: 'Fire danger and restrictions', url: 'https://www.checkitsalright.nz/' },
  ]);
  const placeName = $derived(DISTRICTS[t.district]?.name ? `${DISTRICTS[t.district].name} & ${REGIONS[t.region].name}` : REGIONS[t.region]?.name ?? '');
</script>

<TopBar title="Local" subtitle={placeName} />
<TownPicker id="local-town" />

<section class="links card" aria-labelledby="links-h">
  <h2 id="links-h">Local official links</h2>
  <ul>
    {#each links as l (l.url)}
      <li><a href={l.url} target="_blank" rel="noopener noreferrer"><span>{l.name}</span><Icon name="external" size={16} /></a></li>
    {/each}
  </ul>
  <p class="footnote">Councils don't publish news feeds, so check these for water notices and local road closures.</p>
</section>

<div class="section-head"><h2>{placeName}</h2></div>
{#if error}
  <p class="empty" role="alert">Couldn't load local news. Check your connection.</p>
{:else if !stories}
  <p class="empty" aria-busy="true">Loading local news…</p>
{:else}
  {#each groups as g, i (g.id)}<StoryCard group={g} variant={i === 0 ? 'lead' : 'row'} />{:else}<p class="empty">No local stories in the last week.</p>{/each}
{/if}

<style>
  .links { margin-top: 12px; }
  .links h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; color: var(--label2); margin: 0 0 4px; font-weight: 650; }
  ul { list-style: none; margin: 0; padding: 0; }
  li a { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 44px; border-top: 1px solid var(--sep); font-size: 16px; }
  li:first-child a { border-top: 0; }
  li a :global(svg) { color: var(--label3); flex: none; }
  .footnote { margin: 6px 0 0; }
</style>
