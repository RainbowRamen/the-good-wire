<script lang="ts">
  // Your home spot (sets weather, alerts and local news). Pick a listed town, or search any NZ place.
  // Saved on this device only.
  import { TOWNS, REGIONS, type Place } from '../../shared/places.ts';
  import { app } from '../lib/state.svelte.ts';
  import PlaceSearch from './PlaceSearch.svelte';

  let { id = 'town' }: { id?: string } = $props();
  let searching = $state(false);
  const byRegion = Object.entries(REGIONS).map(([rid, r]) => ({ rid, name: r.name, towns: TOWNS.filter((t) => t.region === rid).sort((a, b) => a.name.localeCompare(b.name)) }));
  const value = $derived(app.prefs.homePlace ? '__place' : app.prefs.town);

  function choose(e: Event) {
    const v = (e.currentTarget as HTMLSelectElement).value;
    if (v === '__place') return;
    app.prefs.town = v;
    app.prefs.homePlace = null;
  }
  function pick(p: Place) {
    app.prefs.homePlace = $state.snapshot(p) as Place;
    searching = false;
  }
</script>

<div class="wrap">
  <label class="picker" for={id}>
    <span class="lbl">Your town</span>
    <select {id} name="town" autocomplete="off" {value} onchange={choose}>
      {#if app.prefs.homePlace}<option value="__place">{app.prefs.homePlace.name}</option>{/if}
      {#each byRegion as g (g.rid)}
        {#if g.towns.length}
          <optgroup label={g.name}>
            {#each g.towns as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
          </optgroup>
        {/if}
      {/each}
    </select>
  </label>
  {#if searching}
    <PlaceSearch id="{id}-search" label="Search any NZ place" onpick={pick} />
    <button class="link" onclick={() => (searching = false)}>Cancel</button>
  {:else}
    <button class="link" onclick={() => (searching = true)}>Not in the list? Search any place in NZ</button>
  {/if}
</div>

<style>
  .wrap { display: grid; gap: var(--s1); }
  .picker { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--bg2); border-radius: 12px; padding: 6px 6px 6px 14px; min-height: 52px; }
  .lbl { font-size: calc(15rem / 17); color: var(--label2); }
  select { border: 0; background-color: var(--card); color: var(--label); border-radius: 10px; padding: 10px 12px; font-size: calc(17rem / 17); min-height: 44px; max-width: 65%; }
  .link { justify-self: start; }
</style>
