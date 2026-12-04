<script lang="ts">
  // Top of every page: weather, settings, alerts banner, large title and "Updated …" with refresh.
  import { app, go } from '../lib/state.svelte.ts';
  import { refresh } from '../lib/news.svelte.ts';
  import { updatedLabel } from '../lib/format.ts';
  import Weather from './Weather.svelte';
  import AlertBanner from './AlertBanner.svelte';
  import Icon from './Icon.svelte';

  let { title, subtitle = '', back = '', showWeather = true, showUpdated = true }:
    { title: string; subtitle?: string; back?: string; showWeather?: boolean; showUpdated?: boolean } = $props();
  // On desktop the sidebar already shows these pages, so Back is left out there.
  const SIDEBAR = ['today', 'local', 'nz', 'opinion', 'interests', 'australia', 'world', 'good', 'weather', 'saved', 'settings', 'sources'];
  const inSidebar = $derived(SIDEBAR.includes(app.route.split('?')[0]));
</script>

<header class="top">
  <div class="bar" class:noback={!back || inSidebar}>
    {#if back}
      <button class="back" onclick={() => go(back)}><Icon name="back" size={20} />Back</button>
    {:else}
      <span class="brand" translate="no">The Good Wire</span>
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
  {#if subtitle || showUpdated}
    <div class="sub-row">
      <span class="subhead">{subtitle}</span>
      {#if showUpdated}
        <span class="upd">
          <span class="when">{app.refreshing ? 'Fetching…' : updatedLabel(app.status?.lastUpdated)}</span>
          <button class="refresh" onclick={refresh} disabled={app.refreshing} aria-label="Refresh: fetch the latest news">
            <span class:spin={app.refreshing}><Icon name="refresh" size={16} /></span>Refresh
          </button>
        </span>
      {/if}
    </div>
  {/if}
</header>

<style>
  .top { padding-top: calc(var(--safe-top) + 6px); }
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; }
  .brand { font-weight: 750; font-size: calc(17rem / 17); white-space: nowrap; }
  .back { display: inline-flex; align-items: center; gap: 2px; color: var(--tint); min-height: 44px; font-size: calc(17rem / 17); margin-left: -6px; }
  .right { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .wx-slot { min-width: 0; }
  .icon-btn { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--label2); flex: none; }
  .icon-btn:hover { background: var(--bg2); }
  .sub-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0 10px; margin-bottom: 4px; min-height: 44px; }
  .upd { display: inline-flex; align-items: center; gap: var(--s3); font-size: calc(14rem / 17); color: var(--label3); white-space: nowrap; }
  .refresh { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; color: var(--tint); font-weight: 500; }
  .refresh:disabled { color: var(--label3); }
  .spin { display: inline-flex; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  /* Desktop: settings live in the sidebar and weather in the right-hand column. */
  @media (min-width: 1100px) { .settings, .wx-slot { display: none; } .brand { display: none; } .bar.noback { display: none; } .top { padding-top: 20px; } }
</style>
