<script lang="ts">
  // Search box for any NZ place. Shows up to 10 matches; tapping one calls onpick.
  import type { Place } from '../../shared/places.ts';
  import { searchPlaces } from '../lib/placeSearch.ts';
  import Icon from './Icon.svelte';

  let { id, label = 'Search any place in New Zealand', onpick }: { id: string; label?: string; onpick: (p: Place) => void } = $props();
  let q = $state('');
  let results = $state<Place[] | null>(null);
  let busy = $state(false);
  let failed = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  function onInput() {
    clearTimeout(timer);
    const term = q.trim();
    failed = false;
    if (term.length < 2) { results = null; return; }
    timer = setTimeout(async () => {
      busy = true;
      try { results = await searchPlaces(term); } catch { failed = true; results = null; } finally { busy = false; }
    }, 300);
  }
  function pick(p: Place) { onpick(p); q = ''; results = null; }
</script>

<div class="ps">
  <label class="visually-hidden" for={id}>{label}</label>
  <div class="box">
    <Icon name="search" size={18} />
    <input {id} name={id} type="search" placeholder="{label}…" autocomplete="off" spellcheck="false" enterkeyhint="search" bind:value={q} oninput={onInput} />
  </div>
  <div aria-live="polite">
    {#if busy && !results}<p class="note">Searching…</p>
    {:else if failed}<p class="note">Place search isn't working right now. Try again soon.</p>
    {:else if results && results.length === 0}<p class="note">No New Zealand place called “{q}”. Check the spelling.</p>
    {:else if results}
      <ul class="results">
        {#each results as p (p.id)}
          <li><button onclick={() => pick(p)}><Icon name="local" size={18} /><span><strong>{p.name}</strong>{#if p.area}<span class="area">{p.area}</span>{/if}</span></button></li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .box { display: flex; align-items: center; gap: var(--s2); background: var(--bg2); border-radius: 12px; padding: 0 var(--s3); color: var(--label3); }
  .box:focus-within { outline: 3px solid var(--tint); outline-offset: 2px; }
  input { flex: 1; border: 0; background: transparent; min-height: 44px; font-size: calc(17rem / 17); color: var(--label); outline: none; min-width: 0; }
  .note { font-size: calc(14rem / 17); color: var(--label2); margin: var(--s2) var(--s1); }
  .results { list-style: none; margin: var(--s2) 0 0; padding: 0; background: var(--bg2); border-radius: 12px; overflow: hidden; }
  .results li + li { border-top: 1px solid var(--sep); }
  .results button { display: flex; align-items: center; gap: var(--s3); width: 100%; min-height: 52px; padding: var(--s2) var(--s4); text-align: left; }
  .results button:hover { background: var(--bg3); }
  .results :global(svg) { color: var(--tint); flex: none; }
  strong { display: block; font-weight: 600; }
  .area { display: block; font-size: calc(14rem / 17); color: var(--label2); }
</style>
