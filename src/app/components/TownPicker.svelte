<script lang="ts">
  // Pick your town (sets weather, alerts and local news). Saved on this device.
  import { TOWNS, REGIONS } from '../../shared/places.ts';
  import { app } from '../lib/state.svelte.ts';

  let { id = 'town' }: { id?: string } = $props();
  const byRegion = Object.entries(REGIONS).map(([rid, r]) => ({ rid, name: r.name, towns: TOWNS.filter((t) => t.region === rid).sort((a, b) => a.name.localeCompare(b.name)) }));
</script>

<label class="picker" for={id}>
  <span class="lbl">Your town</span>
  <select {id} name="town" autocomplete="off" bind:value={app.prefs.town}>
    {#each byRegion as g (g.rid)}
      {#if g.towns.length}
        <optgroup label={g.name}>
          {#each g.towns as t (t.id)}<option value={t.id}>{t.name}</option>{/each}
        </optgroup>
      {/if}
    {/each}
  </select>
</label>

<style>
  .picker { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: var(--bg2); border-radius: 12px; padding: 6px 6px 6px 14px; min-height: 52px; }
  .lbl { font-size: calc(15rem / 17); color: var(--label2); }
  select { border: 0; background-color: var(--card); color: var(--label); border-radius: 10px; padding: 10px 12px; font-size: calc(17rem / 17); min-height: 44px; max-width: 65%; }
</style>
