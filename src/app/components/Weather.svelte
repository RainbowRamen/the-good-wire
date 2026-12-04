<script lang="ts">
  // Local weather: a small pill (phone/tablet) or a card with a 4-day forecast (desktop).
  import { getWeather, describe, windWords, dayName, type Weather } from '../lib/weather.ts';
  import { town } from '../lib/state.svelte.ts';
  import Icon from './Icon.svelte';

  let { mode = 'pill' }: { mode?: 'pill' | 'card' } = $props();
  let wx = $state<Weather | null>(null);
  let failed = $state(false);
  const t = $derived(town());

  $effect(() => {
    const current = t;
    failed = false;
    getWeather(current).then((w) => (wx = w)).catch(() => (failed = true));
  });
  const d = $derived(wx ? describe(wx.code, wx.isDay) : null);
</script>

{#if mode === 'pill'}
  <div class="pill-wrap">
    <a class="pill" href="#/weather" aria-label={wx && d ? `Weather in ${t.name}: ${Math.round(wx.temp)} degrees, ${d.text}, ${windWords(wx)}. Open the full forecast.` : `Weather in ${t.name}. Open the full forecast.`}>
      {#if wx && d}
        <Icon name={d.icon} size={18} />
        <span class="town">{t.name}</span>
        <strong class="num">{Math.round(wx.temp)}°</strong>
        <span class="wind">· {windWords(wx)}</span>
      {:else if failed}
        <span class="town">{t.name}</span><span class="wind">Weather unavailable</span>
      {:else}
        <span class="town">{t.name}</span><span class="wind">…</span>
      {/if}
    </a>
  </div>
{:else}
  <section class="card wx-card" aria-label="Weather in {t.name}">
    <div class="k">Weather in {t.name}</div>
    {#if wx && d}
      <div class="now">
        <Icon name={d.icon} size={40} />
        <div>
          <div class="temp num">{Math.round(wx.temp)}°</div>
          <div class="desc">{d.text} · feels like <span class="num">{Math.round(wx.feels)}°</span></div>
          <div class="desc">{windWords(wx)} <span class="num">{Math.round(wx.wind)}</span> km/h, gusts <span class="num">{Math.round(wx.gust)}</span></div>
        </div>
      </div>
      {@render forecast(wx)}
    {:else if failed}
      <p class="desc">Weather is unavailable right now.</p>
    {:else}
      <p class="desc">Loading…</p>
    {/if}
  </section>
{/if}

{#snippet forecast(w: Weather)}
  <ol class="days">
    {#each w.days.slice(0, 4) as day, i (day.date)}
      {@const dd = describe(day.code)}
      <li>
        <span class="dn">{dayName(day.date, i)}</span>
        <Icon name={dd.icon} size={22} label={dd.text} />
        <span class="num hi">{Math.round(day.max)}°</span>
        <span class="num lo">{Math.round(day.min)}°</span>
        {#if day.rain >= 30}<span class="rain num">{day.rain}%</span>{/if}
      </li>
    {/each}
  </ol>
  <a class="full link" href="#/weather">Full forecast: 24 hours and 10 days</a>
  <p class="credit">Weather: <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a> (CC BY 4.0)</p>
{/snippet}

<style>
  .pill-wrap { position: relative; min-width: 0; }
  .pill { position: relative; display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; border-radius: 999px; background: var(--bg2); font-size: calc(15rem / 17); white-space: nowrap; max-width: 100%; overflow: hidden; }
  .town { color: var(--label2); }
  .wind { color: var(--label2); overflow: hidden; text-overflow: ellipsis; }
  /* Too tight for the wind words on phones: temperature only. */
  @media (max-width: 420px) { .wind { display: none; } }
  .full { margin-top: 4px; }
  .k { font-size: calc(15rem / 17); font-weight: 600; color: var(--label2); margin-bottom: 8px; }
  .now { display: flex; gap: 12px; align-items: center; }
  .temp { font-size: calc(40rem / 17); font-weight: 700; line-height: 1; }
  .desc { font-size: calc(14rem / 17); color: var(--label2); margin-top: 4px; }
  .days { list-style: none; margin: 10px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .days li { display: flex; flex-direction: column; align-items: center; gap: 3px; background: var(--card); border-radius: 10px; padding: 8px 2px; font-size: calc(13rem / 17); }
  .dn { color: var(--label2); font-weight: 600; }
  .hi { font-size: calc(16rem / 17); font-weight: 650; }
  .lo { color: var(--label3); }
  .rain { color: var(--tint); font-size: calc(13rem / 17); }
  .credit { margin: 8px 0 0; font-size: calc(13rem / 17); color: var(--label3); }
  .credit a { text-decoration: underline; }
</style>
