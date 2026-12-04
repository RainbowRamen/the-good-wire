<script lang="ts">
  // Search the last 30 days of headlines and snippets.
  import { app } from '../lib/state.svelte.ts';
  import { api } from '../lib/api.ts';
  import { groupOnly } from '../lib/derive.ts';
  import { filterStories } from '../../shared/rank.ts';
  import { outlets } from '../lib/state.svelte.ts';
  import type { Story } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';
  import StoryCard from '../components/StoryCard.svelte';
  import Icon from '../components/Icon.svelte';

  let q = $state('');
  let results = $state<Story[] | null>(null);
  let busy = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function onInput() {
    clearTimeout(timer);
    const term = q.trim();
    if (term.length < 2) { results = null; return; }
    timer = setTimeout(async () => {
      busy = true;
      try { results = await api.search(term); } catch { results = []; } finally { busy = false; }
    }, 300);
  }
  const groups = $derived(results ? groupOnly(filterStories(results, app.prefs, outlets)) : []);
</script>

<TopBar title="Search" />
<form class="search" role="search" onsubmit={(e) => { e.preventDefault(); onInput(); }}>
  <Icon name="search" size={18} />
  <label class="visually-hidden" for="q">Search news</label>
  <!-- svelte-ignore a11y_autofocus -->
  <input id="q" type="search" placeholder="Search 30 days of news" bind:value={q} oninput={onInput} autocomplete="off" enterkeyhint="search" autofocus />
</form>

{#if busy}
  <p class="empty" aria-live="polite">Searching…</p>
{:else if results && groups.length === 0}
  <p class="empty" aria-live="polite">No stories found for “{q}”.</p>
{:else if results}
  <p class="footnote" aria-live="polite">{groups.length} result{groups.length === 1 ? '' : 's'}</p>
  {#each groups as g (g.id)}<StoryCard group={g} showSnippet />{/each}
{:else}
  <p class="empty">Search headlines and snippets from the last 30 days.</p>
{/if}

<style>
  .search { display: flex; align-items: center; gap: 8px; background: var(--bg2); border-radius: 12px; padding: 0 12px; margin: 6px 0 10px; color: var(--label3); }
  input { flex: 1; border: 0; background: transparent; min-height: 44px; font-size: 17px; color: var(--label); outline: none; }
</style>
