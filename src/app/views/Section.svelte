<script lang="ts">
  import { untrack } from 'svelte';
  // One section page: New Zealand, Opinion, Interests, Australia, World (+ interesting reads) or Good news.
  import { app, outlets } from '../lib/state.svelte.ts';
  import { api } from '../lib/api.ts';
  import { rank, goodGroups } from '../lib/derive.ts';
  import { TOPIC_LABEL, LEAN_LABEL } from '../lib/format.ts';
  import { LEANS, type Lean, type Story, type Topic } from '../../shared/types.ts';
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
  let attempt = $state(0);

  $effect(() => {
    const s = section;
    void app.dataVersion;
    void attempt;
    stories = null; extra = []; error = false;
    // Filters live in the link (e.g. #/opinion?lean=left), so Back and bookmarks keep them.
    const q = new URLSearchParams(untrack(() => app.route).split('?')[1] ?? '');
    topic = (q.get('topic') as Topic | null) ?? 'all';
    lean = (q.get('lean') as Lean | null) ?? 'all';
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
  const leanOn = (l: Lean) => app.prefs.leans.includes(l);
  function setFilter(key: 'topic' | 'lean', value: string) {
    if (key === 'topic') topic = value as Topic | 'all'; else lean = value as Lean | 'all';
    const url = `#/${section}${value === 'all' ? '' : `?${key}=${value}`}`;
    history.replaceState(null, '', url); // no page jump
  }
</script>

<TopBar title={cfg.title} subtitle={cfg.subtitle} back={section === 'nz' ? 'today' : 'browse'} />

{#if section === 'interests'}
  <div class="chip-row wrap" role="group" aria-label="Filter by topic">
    <button class="chip" aria-pressed={topic === 'all'} onclick={() => setFilter('topic', 'all')}>All</button>
    {#each topics as t (t)}<button class="chip" aria-pressed={topic === t} onclick={() => setFilter('topic', t)}>{TOPIC_LABEL[t]}</button>{/each}
  </div>
{/if}
{#if section === 'opinion'}
  <div class="seg" role="group" aria-label="Filter by lean">
    <button aria-pressed={lean === 'all'} onclick={() => setFilter('lean', 'all')}>All</button>
    {#each LEANS as l (l)}<button aria-pressed={lean === l} disabled={!leanOn(l)} onclick={() => setFilter('lean', l)}>{LEAN_LABEL[l]}</button>{/each}
  </div>
  {#if LEANS.some((l) => !leanOn(l))}
    <p class="footnote">Greyed-out leans are switched off in <a class="inline" href="#/settings">Settings</a>.</p>
  {/if}
{/if}

{#if error}
  <div class="empty" role="alert">Couldn't load this section. Check your connection. <button class="link" onclick={() => attempt++}>Try again</button></div>
{:else if !stories}
  <p class="empty" aria-busy="true">Loading…</p>
{:else}
  <h2 class="visually-hidden">Stories</h2>
  {#each groups as g, i (g.id)}
    <StoryCard group={g} variant={i === 0 && section !== 'opinion' ? 'lead' : 'row'} showLean={section === 'opinion'} showTopic={section === 'interests'} showSnippet={section === 'opinion'} />
  {:else}
    <p class="empty">Nothing here right now{section === 'opinion' && lean !== 'all' ? ' for this lean' : ''}. If you've switched things off, <a class="inline" href="#/settings">check Settings</a>.</p>
  {/each}
  {#if section === 'world' && reads.length}
    <div class="section-head"><h2>Interesting reads</h2></div>
    {#each reads.slice(0, 15) as g (g.id)}<StoryCard group={g} showSnippet />{/each}
  {/if}
{/if}

<style>
  .seg { display: flex; background: var(--bg2); border-radius: 10px; padding: 3px; margin: 4px 0 8px; }
  .seg button { flex: 1; min-height: 40px; border-radius: 8px; font-size: calc(15rem / 17); color: var(--label2); }
  .seg button:disabled { color: var(--label3); opacity: 0.55; cursor: not-allowed; }
  .seg button[aria-pressed='true'] { background: var(--card); color: var(--label); font-weight: 650; box-shadow: 0 1px 3px rgba(0,0,0,.12); }
</style>
