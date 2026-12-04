<script lang="ts">
  // Top of every page: weather, settings, alerts banner, large title and "Updated …" with refresh.
  import { app, go } from '../lib/state.svelte.ts';
  import { refresh } from '../lib/news.svelte.ts';
  import { updatedLabel } from '../lib/format.ts';
  import Weather from './Weather.svelte';
  import AlertBanner from './AlertBanner.svelte';
  import Icon from './Icon.svelte';

  let { title, subtitle = '', back = '', showWeather = true }: { title: string; subtitle?: string; back?: string; showWeather?: boolean } = $props();
</script>

<header class="top">
  <div class="bar" class:noback={!back}>
    {#if back}
      <button class="back" onclick={() => go(back)}><Icon name="back" size={20} />Back</button>
    {:else}
      <span class="brand">The Good Wire</span>
    {/if}
    <div class="right">
      {#if showWeather}<span class="wx-slot"><Weather /></span>{/if}
      {#if !app.route.startsWith("settings")}<button class="icon-btn settings" onclick={() => go("settings")} aria-label="Settings"><Icon name="settings" size={20} /></button>{/if}
    </div>
  </div>
  <AlertBanner />
  <div class="title-row">
    <h1 class="large-title">{title}</h1>
  </div>
  <div class="sub-row">
    <span class="subhead">{subtitle}</span>
    <button class="updated" onclick={refresh} disabled={app.refreshing} aria-label="{updatedLabel(app.status?.lastUpdated)}. Fetch the latest news">
      <span>{app.refreshing ? 'Fetching…' : updatedLabel(app.status?.lastUpdated)}</span>
      <span class:spin={app.refreshing}><Icon name="refresh" size={16} /></span>
    </button>
  </div>
</header>

<style>
  .top { padding-top: calc(var(--safe-top) + 6px); }
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; }
  .brand { font-weight: 750; font-size: 17px; white-space: nowrap; }
  .back { display: inline-flex; align-items: center; gap: 2px; color: var(--tint); min-height: 44px; font-size: 17px; margin-left: -6px; }
  .right { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .wx-slot { min-width: 0; }
  .icon-btn { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--label2); flex: none; }
  .icon-btn:hover { background: var(--bg2); }
  .sub-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 4px; }
  .updated { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--label3); min-height: 44px; white-space: nowrap; }
  .updated:hover { color: var(--tint); }
  .spin { display: inline-flex; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  /* Desktop: settings live in the sidebar and weather in the right-hand column. */
  @media (min-width: 1100px) { .settings, .wx-slot { display: none; } .brand { display: none; } .bar.noback { display: none; } .top { padding-top: 20px; } }
</style>
