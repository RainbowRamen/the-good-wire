<script lang="ts">
  // One section page: New Zealand, Opinion, Interests, Australia, World (+ interesting reads) or Good news.
  import { app, outlets } from '../lib/state.svelte.ts';
  import { api } from '../lib/api.ts';
  import { rank, goodGroups } from '../lib/derive.ts';
  import { TOPIC_LABEL, LEAN_LABEL } from '../lib/format.ts';
  import type { Lean, Story, Topic } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';
  import StoryCard from '../components/StoryCard.svelte';

  type Key = 'nz' | 'opinion' | 'interests' | 'australia' | 'world' | 'good';
  let { section }: { section: Key } = $props();

  const CONFIG: Record<Key, { title: string; subtitle: string; hours: number }> = {
    nz: { title: 'New Zealand', subtitle: 'National news', hours: 72 },
    opinion: { title: 'Opinion', subtitle: 'Commentary, labelled with each outlet’s lean', hours: 24 * 7 },
    interests: { title: 'Interests', subtitle: 'Technology, science and games', hours: 24 * 4 },
    australia: { title: 'Australia', subtitle: 'Main stories from across the Tasman', hours: 48 },
    world: { title: 'World', subtitle: 'Major headlines, then interesting reads', hours: 48 },
    good: { title: 'Good news', subtitle: 'Uplifting stories from home and away', hours: 24 * 7 },
  };
  const cfg = $derived(CONFIG[section]);

  let stories = $state<Story[] | null>(null);
  let extra = $state<Story[]>([]);
  let error = $state(false);
  let topic = $state<Topic | 'all'>('all');
  let lean = $state<Lean | 'all'>('all');

  $effect(() => {
    const s = section;
    void app.dataVersion;
    stories = null; extra = []; error = false; topic = 'all'; lean = 'all';
    const c = CONFIG[s];
    const main = s === 'good' ? api.section('goodnews', c.hours) : api.section(s, c.hours);
    const more = s === 'world' ? api.section('reads', 24 * 7, 40) : s === 'good' ? api.section('nz', 48) : Promise.resolve([]);
    Promise.all([main, more]).then(([a, b]) => { stories = a; extra = b; }).catch(() => (error = true));
  });

  const groups = $derived.by(() => {
    if (!stories) return [];
    const p = app.prefs;
    if (section === 'good') return goodGroups(stories, extra, p, 40);
    let list = rank(stories, p);
    if (section === 'interests' && topic !== 'all') list = list.filter((g) => g.lead.topic === topic);
    if (section === 'opinion' && lean !== 'all') list = list.filter((g) => g.stories.some((x) => outlets[x.outlet]?.lean === lean));
    return list;
  });
  const reads = $derived(section === 'world' ? rank(extra, app.prefs) : []);
  const topics = $derived(app.prefs.interests);
  const leans = $derived(app.prefs.leans);
</script>

<TopBar title={cfg.title} subtitle={cfg.subtitle} back={section === 'nz' ? 'today' : 'browse'} />

{#if section === 'interests'}
  <div class="chip-row" role="group" aria-label="Filter by topic">
    <button class="chip" aria-pressed={topic === 'all'} onclick={() => (topic = 'all')}>All</button>
    {#each topics as t (t)}<button class="chip" aria-pressed={topic === t} onclick={() => (topic = t)}>{TOPIC_LABEL[t]}</button>{/each}
  </div>
{/if}
{#if section === 'opinion'}
  <div class="seg" role="group" aria-label="Filter by lean">
    <button aria-pressed={lean === 'all'} onclick={() => (lean = 'all')}>All</button>
    {#each leans as l (l)}<button aria-pressed={lean === l} onclick={() => (lean = l)}>{LEAN_LABEL[l]}</button>{/each}
  </div>
{/if}

{#if error}
  <p class="empty" role="alert">Couldn't load this section. Check your connection.</p>
{:else if !stories}
  <p class="empty" aria-busy="true">Loading…</p>
{:else}
  {#each groups as g, i (g.id)}
    <StoryCard group={g} variant={i === 0 && section !== 'opinion' ? 'lead' : 'row'} showLean={section === 'opinion'} showTopic={section === 'interests'} showSnippet={section === 'opinion'} />
  {:else}
    <p class="empty">Nothing here right now{section === 'opinion' && lean !== 'all' ? ' for this lean' : ''}.</p>
  {/each}
  {#if section === 'world' && reads.length}
    <div class="section-head"><h2>Interesting reads</h2></div>
    {#each reads.slice(0, 15) as g (g.id)}<StoryCard group={g} showSnippet />{/each}
  {/if}
{/if}

<style>
  .seg { display: flex; background: var(--bg2); border-radius: 10px; padding: 3px; margin: 4px 0 8px; }
  .seg button { flex: 1; min-height: 36px; border-radius: 8px; font-size: 14px; color: var(--label2); }
  .seg button[aria-pressed='true'] { background: var(--card); color: var(--label); font-weight: 650; box-shadow: 0 1px 3px rgba(0,0,0,.12); }
</style>
