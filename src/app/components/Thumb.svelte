<script lang="ts">
  // A story photo loaded straight from the publisher (never copied), with a tidy fallback tile.
  import { outletHue, initials } from '../lib/format.ts';
  import { outletName } from '../lib/state.svelte.ts';

  let { src, outlet, size = 'small' }: { src: string | null; outlet: string; size?: 'small' | 'large' | 'tile' } = $props();
  let failed = $state(false);
  const hue = $derived(outletHue(outlet));
  const name = $derived(outletName(outlet));
  // Intrinsic size hints (the box itself is fixed by CSS), so nothing jumps while photos load.
  const dims = $derived(size === 'small' ? [88, 88] : size === 'large' ? [1600, 900] : [1200, 800]);
</script>

<!-- Only a story with no photo at all gets the short band; a photo that fails keeps its space (no jump). -->
<div class="thumb {size}" class:noimg={!src} style="--hue:{hue}">
  {#if src && !failed}
    <img {src} alt="" width={dims[0]} height={dims[1]} loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror={() => (failed = true)} />
  {:else}
    <span class="fallback" aria-hidden="true">{size === 'small' ? initials(name) : name}</span>
  {/if}
</div>

<style>
  .thumb { position: relative; overflow: hidden; border-radius: 10px; background: hsl(var(--hue) 30% 90%); flex: none; }
  @media (prefers-color-scheme: dark) { .thumb { background: hsl(var(--hue) 22% 22%); } }
  .small { width: 88px; height: 88px; }
  .large { width: 100%; aspect-ratio: 16 / 9; border-radius: var(--radius); }
  /* Without a photo, a big empty block looks broken: keep the fallback short. */
  .large.noimg { aspect-ratio: 4 / 1; }
  .tile { width: 100%; aspect-ratio: 3 / 2; border-radius: 12px; }
  img { width: 100%; height: 100%; object-fit: cover; }
  .fallback { position: absolute; inset: 0; display: flex; align-items: flex-end; padding: 8px 10px; font-weight: 700; font-size: calc(13rem / 17); line-height: 1.15;
    color: hsl(var(--hue) 35% 30%); letter-spacing: 0.01em; }
  .large .fallback, .tile .fallback { font-size: calc(17rem / 17); padding: 14px 16px; }
  @media (prefers-color-scheme: dark) { .fallback { color: hsl(var(--hue) 40% 78%); } }
</style>
