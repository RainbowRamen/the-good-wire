<script lang="ts">
  // Feed health: which sources worked at the last fetch. One failing feed never stops the rest.
  import { api } from '../lib/api.ts';
  import { outletName, app } from '../lib/state.svelte.ts';
  import { ago } from '../lib/format.ts';
  import type { FeedHealth } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';

  let feeds = $state<FeedHealth[] | null>(null);
  let usage = $state<{ readsToday: number; readLimit: number } | null>(null);
  let error = $state(false);
  let tech = $state(false); // technical details, for whoever runs the app
  $effect(() => { void app.dataVersion; api.feeds().then((r) => { feeds = r.feeds; usage = r.usage ?? null; }).catch(() => (error = true)); });
  const pct = $derived(usage ? Math.round((usage.readsToday / usage.readLimit) * 1000) / 10 : 0);
  const problems = $derived((feeds ?? []).filter((f) => !f.ok || f.stale).sort((a, b) => Number(a.ok) - Number(b.ok)));
  const healthy = $derived((feeds ?? []).filter((f) => f.ok && !f.stale).sort((a, b) => outletName(a.outlet).localeCompare(outletName(b.outlet))));
</script>

<TopBar title="Feed health" subtitle={feeds ? `${healthy.length} of ${feeds.length} feeds OK` : ''} back="settings" showWeather={false} showUpdated={false} />

{#if error}<p class="empty" role="alert">Couldn't load feed health.</p>
{:else if !feeds}<p class="empty" aria-busy="true">Loading…</p>
{:else}
  <p class="intro">Which news sources worked at the last update. One source failing never stops the others.</p>
  <button class="tech-toggle" aria-expanded={tech} onclick={() => (tech = !tech)}>{tech ? 'Hide' : 'Show'} technical details</button>
  {#if usage && tech}
    <h2 class="lbl">Free database use today</h2>
    <div class="list usage">
      <p><strong class="num">{usage.readsToday.toLocaleString('en-NZ')}</strong> of {usage.readLimit.toLocaleString('en-NZ')} free reads (<span class="num">{pct}%</span>)</p>
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} aria-label="Free database reads used today"><span style="width:{Math.min(100, pct)}%" class:warn={pct >= 60}></span></div>
      <p class="hint">Resets daily at 1 pm in summer (noon in winter). This is an estimate; the Cloudflare dashboard has the exact figure.</p>
    </div>
  {/if}
  {#if problems.length}
    <h2 class="lbl">Needs attention ({problems.length})</h2>
    <ul class="list">
      {#each problems as f (f.url)}
        <li><strong>{outletName(f.outlet)}</strong>
          <span class="bad">{f.ok ? `No new stories since ${f.newest ? ago(f.newest).toLowerCase() : 'ever'}` : f.error}</span>
          {#if tech}<span class="url">{f.url}</span>{/if}</li>
      {/each}
    </ul>
  {/if}
  <h2 class="lbl">Working ({healthy.length})</h2>
  <ul class="list">
    {#each healthy as f (f.url)}
      <li><strong>{outletName(f.outlet)}</strong><span class="ok">Newest story {f.newest ? ago(f.newest).toLowerCase() : 'unknown'}</span>{#if tech}<span class="url">{f.url}</span>{/if}</li>
    {/each}
  </ul>
{/if}

<style>
  .intro { font-size: calc(15rem / 17); color: var(--label2); margin: 4px 0 0; }
  .tech-toggle { color: var(--tint); font-size: calc(15rem / 17); min-height: 44px; }
  .lbl { font-size: calc(15rem / 17); font-weight: 600; color: var(--label2); margin: 22px 4px 6px; }
  .list { list-style: none; margin: 0; padding: 0; background: var(--bg2); border-radius: 12px; }
  li { display: grid; gap: 2px; padding: 10px 16px; border-top: 1px solid var(--sep); font-size: calc(15rem / 17); }
  li:first-child { border-top: 0; }
  .bad { color: var(--red); font-size: calc(14rem / 17); }
  .ok { color: var(--green); font-size: calc(14rem / 17); }
  .usage { padding: 12px 16px; }
  .usage p { margin: 0; font-size: calc(15rem / 17); }
  .usage .hint { font-size: calc(13rem / 17); color: var(--label3); margin-top: 6px; }
  .meter { height: 8px; border-radius: 4px; background: var(--bg3); margin-top: 8px; overflow: hidden; }
  .meter span { display: block; height: 100%; background: var(--green); border-radius: 4px; }
  .meter span.warn { background: var(--orange, #ff9500); }
  .url { color: var(--label3); font-size: calc(13rem / 17); overflow-wrap: anywhere; }
</style>
