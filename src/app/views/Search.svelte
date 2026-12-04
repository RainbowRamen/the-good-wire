<script lang="ts">
  // Search the last 30 days of headlines and snippets.
  import { app } from '../lib/state.svelte.ts';
  import { api } from '../lib/api.ts';
  import { groupOnly } from '../lib/derive.ts';
  import { filterStories, dropPaywalled } from '../../shared/rank.ts';
  import { outlets } from '../lib/state.svelte.ts';
  import type { Story } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';
  import StoryCard from '../components/StoryCard.svelte';
  import Icon from '../components/Icon.svelte';

  // Focus the box on computers only: on phones it would pop the keyboard over the page.
  let input: HTMLInputElement | undefined = $state();
  $effect(() => { if (input && matchMedia('(pointer: fine)').matches) input.focus(); });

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
  const groups = $derived(results ? dropPaywalled(groupOnly(filterStories(results, app.prefs, outlets)), app.prefs) : []);
</script>

<TopBar title="Search" showUpdated={false} />
<form class="search" role="search" onsubmit={(e) => { e.preventDefault(); onInput(); }}>
  <Icon name="search" size={18} />
  <label class="visually-hidden" for="q">Search news</label>
  <input id="q" name="q" type="search" placeholder="Search 30 days of news…" bind:this={input} bind:value={q} oninput={onInput} autocomplete="off" spellcheck="false" enterkeyhint="search" />
</form>

{#if busy && !results}
  <p class="empty" aria-live="polite">Searching…</p>
{:else if results && groups.length === 0 && !busy}
  <p class="empty" aria-live="polite">No stories found for “{q}”.</p>
{:else if results}
  <!-- Earlier results stay on screen (dimmed) while a new search runs. -->
  <p class="footnote" aria-live="polite">{busy ? 'Searching…' : `${groups.length} result${groups.length === 1 ? '' : 's'}`}</p>
  <h2 class="visually-hidden">Results</h2>
  <div class="results" class:busy>{#each groups as g (g.id)}<StoryCard group={g} showSnippet />{/each}</div>
{:else}
  <p class="empty">Search headlines and snippets from the last 30 days.</p>
{/if}

<style>
  .search { display: flex; align-items: center; gap: 8px; background: var(--bg2); border-radius: 12px; padding: 0 12px; margin: 6px 0 10px; color: var(--label3); }
  .search:focus-within { outline: 3px solid var(--tint); outline-offset: 2px; }
  input { flex: 1; border: 0; background: transparent; min-height: 44px; font-size: calc(17rem / 17); color: var(--label); outline: none; }
  .results { transition: opacity 0.15s; }
  .results.busy { opacity: 0.5; }
</style>
