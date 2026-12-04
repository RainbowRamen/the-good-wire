<script lang="ts">
  // The full weather page: now, the next 24 hours and 10 days, for the chosen town.
  // Official warnings show in the alerts banner at the top, as on every page.
  import { getWeather, describe, windWords, compass, dayName, localTime, uvWords, type Weather, type Day } from '../lib/weather.ts';
  import { app, town, toast } from '../lib/state.svelte.ts';
  import { placeToTown, type Place } from '../../shared/places.ts';
  import PlaceSearch from '../components/PlaceSearch.svelte';
  import { clock } from '../lib/format.ts';
  import TopBar from '../components/TopBar.svelte';
  import TownPicker from '../components/TownPicker.svelte';
  import Icon from '../components/Icon.svelte';
  import HourStrip from '../components/HourStrip.svelte';
  import Ratings from '../components/Ratings.svelte';
  import { rateAll } from '../lib/activity.ts';

  let wx = $state<Weather | null>(null);
  let failed = $state(false);
  let attempt = $state(0);
  const home = $derived(town());
  // Which place is showing: your home spot (null), or one you saved or searched for.
  let viewing = $state<Place | null>(null);
  const t = $derived(viewing ? placeToTown(viewing) : home);
  const saved = $derived(app.prefs.places);
  const isSaved = (p: Place) => saved.some((x) => x.id === p.id);

  function show(p: Place | null) { viewing = p; wx = null; }
  function savePlace(p: Place) {
    if (!isSaved(p)) app.prefs.places.push($state.snapshot(p) as Place);
    toast(`${p.name} saved to your places`);
  }
  function removePlace(p: Place) {
    const i = app.prefs.places.findIndex((x) => x.id === p.id);
    if (i < 0) return;
    const [gone] = app.prefs.places.splice(i, 1);
    if (viewing?.id === p.id) show(null);
    toast(`${p.name} removed`, () => app.prefs.places.splice(Math.min(i, app.prefs.places.length), 0, gone));
  }
  function makeHome(p: Place) {
    app.prefs.homePlace = $state.snapshot(p) as Place;
    show(null);
    toast(`${p.name} is now your home spot`);
  }

  $effect(() => {
    const current = t;
    void attempt;
    failed = false;
    // Ignore a slow answer for a place you've already moved away from.
    getWeather(current).then((w) => { if (t.id === current.id) wx = w; }).catch(() => { if (t.id === current.id) failed = true; });
  });

  const d = $derived(wx ? describe(wx.code, wx.isDay) : null);
  const today = $derived(wx?.days[0]);
  // The 10-day temperature range, for the bars.
  const lo = $derived(wx ? Math.min(...wx.days.map((x) => x.min)) : 0);
  const hi = $derived(wx ? Math.max(...wx.days.map((x) => x.max)) : 1);
  const pct = (v: number) => ((v - lo) / Math.max(1, hi - lo)) * 100;
  const r = Math.round;

  // Which days in the 10-day list are opened up (by date, so it survives a refresh of the data).
  let open = $state<Record<string, boolean>>({});
  // The hours still to come today; on later days, all of them.
  const thisHour = $derived(wx ? wx.now.slice(0, 13) + ':00' : '');
  const ahead = (day: Day) => day.hours.filter((h) => h.time >= thisHour);
  // Being outside: the rest of today, or tomorrow once today's daylight is over.
  const outside = $derived.by(() => {
    if (!wx) return null;
    const rest = rateAll(ahead(wx.days[0]));
    if (rest.length) return { when: 'Rest of today', ratings: rest };
    return wx.days[1] ? { when: 'Tomorrow', ratings: rateAll(wx.days[1].hours) } : null;
  });
  const span = (xs: number[]) => (xs.length ? [Math.min(...xs), Math.max(...xs)] : [0, 0]);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((t, x) => t + x, 0) / xs.length : 0);
</script>

<TopBar title="Weather" subtitle={viewing ? `${t.name}${viewing.area ? `, ${viewing.area}` : ''}` : `${t.name} (your home spot)`} showWeather={false} showUpdated={false} />

<div class="places" role="group" aria-label="Choose a place">
  <button class="chip" aria-pressed={!viewing} onclick={() => show(null)}><Icon name="local" size={16} />{home.name}</button>
  {#each saved as p (p.id)}
    <span class="saved-chip">
      <button class="chip" aria-pressed={viewing?.id === p.id} onclick={() => show(p)}>{p.name}</button>
      <button class="rm" onclick={() => removePlace(p)} aria-label="Remove {p.name} from your places"><Icon name="close" size={14} /></button>
    </span>
  {/each}
</div>
<PlaceSearch id="weather-place" label="Check another place in NZ" onpick={show} />
{#if viewing}
  <div class="actions">
    {#if !isSaved(viewing)}<button class="act" onclick={() => viewing && savePlace(viewing)}>Save to my places</button>{/if}
    <button class="act" onclick={() => viewing && makeHome(viewing)}>Make this my home spot</button>
  </div>
{/if}

{#if failed}
  <div class="empty" role="alert">Weather is unavailable right now. <button class="link" onclick={() => attempt++}>Try again</button></div>
{:else if !wx || !d || !today}
  <p class="empty" aria-busy="true">Loading the forecast…</p>
{:else}
  <section class="now card" aria-label="Weather now in {t.name}">
    <div class="main">
      <Icon name={d.icon} size={56} />
      <div>
        <p class="temp num">{r(wx.temp)}°</p>
        <p class="desc">{d.text}</p>
        <p class="sub">Feels like <span class="num">{r(wx.feels)}°</span>. High <span class="num">{r(today.max)}°</span>, low <span class="num">{r(today.min)}°</span></p>
      </div>
    </div>
    <dl class="facts">
      <div><dt>Wind</dt><dd>{windWords(wx)}<span class="small num">{r(wx.wind)} km/h, gusts {r(wx.gust)}</span></dd></div>
      <div><dt>Rain today</dt><dd class="num">{today.rain}%<span class="small num">{today.mm.toFixed(1)} mm expected</span></dd></div>
      <div><dt>UV today</dt><dd>{uvWords(today.uv)} <span class="num">({r(today.uv)})</span><span class="small">{today.uv >= 3 ? 'Sun protection needed' : 'No sun protection needed'}</span></dd></div>
      <div><dt>Humidity</dt><dd class="num">{r(wx.humidity)}%</dd></div>
      <div><dt>Sunrise</dt><dd class="num">{localTime(today.sunrise, true)}</dd></div>
      <div><dt>Sunset</dt><dd class="num">{localTime(today.sunset, true)}</dd></div>
      <div><dt>Pressure</dt><dd class="num">{r(wx.pressure)} hPa</dd></div>
    </dl>
  </section>

  {#if outside?.ratings.length}
    <div class="section-head"><h2>Good for getting outside</h2></div>
    <p class="when">{outside.when}, in daylight</p>
    <Ratings ratings={outside.ratings} />
  {/if}

  <div class="section-head"><h2>Next 24 hours</h2></div>
  <HourStrip hours={wx.hours} nowFirst label="Hourly forecast, scrolls sideways" />
  <p class="footnote">Each hour: temperature, chance of rain, and wind speed.</p>

  <div class="section-head"><h2>10-day forecast</h2></div>
  <p class="footnote top">Tap a day for its hours and how good it is for getting outside.</p>
  <ul class="days">
    {#each wx.days as day, i (day.date)}
      {@const dd = describe(day.code)}
      {@const hrs = i === 0 ? ahead(day) : day.hours}
      {@const [fLo, fHi] = span(day.hours.map((h) => h.feels))}
      <li>
        <details bind:open={open[day.date]}>
          <summary>
            <div class="row">
              <span class="dn">{dayName(day.date, i)}</span>
              <span class="di"><Icon name={dd.icon} size={24} label={dd.text} />{#if day.rain >= 20}<span class="dr num">{day.rain}%</span>{/if}</span>
              <span class="range">
                <span class="lo num">{r(day.min)}°</span>
                <span class="bar" aria-hidden="true"><span style="left:{pct(day.min)}%; right:{100 - pct(day.max)}%"></span></span>
                <span class="hi num">{r(day.max)}°</span>
              </span>
              <span class="chev" aria-hidden="true"><Icon name="chevron-down" size={18} /></span>
            </div>
            <p class="more">
              <span>{dd.text}</span>
              {#if day.mm >= 0.5}<span class="num">{day.mm.toFixed(day.mm < 10 ? 1 : 0)} mm rain</span>{/if}
              <span class="num" class:strong={day.gust >= 60}>Gusts {r(day.gust)} km/h {compass(day.dir)}</span>
              <span class="num">UV {r(day.uv)}</span>
            </p>
          </summary>
          {#if open[day.date]}
            {@const rs = rateAll(hrs)}
            <div class="detail">
              <dl class="facts compact">
                <div><dt>Wind</dt><dd>{windWords({ wind: day.wind, gust: day.gust, windDir: day.dir })}<span class="small num">Up to {r(day.wind)} km/h, gusts {r(day.gust)}</span></dd></div>
                <div><dt>Rain</dt><dd class="num">{day.rain}%<span class="small num">{day.mm.toFixed(1)} mm expected</span></dd></div>
                <div><dt>UV</dt><dd>{uvWords(day.uv)} <span class="num">({r(day.uv)})</span><span class="small">{day.uv >= 3 ? 'Sun protection needed' : 'No sun protection needed'}</span></dd></div>
                <div><dt>Feels like</dt><dd class="num">{r(fLo)}° to {r(fHi)}°</dd></div>
                <div><dt>Humidity</dt><dd class="num">{r(avg(day.hours.map((h) => h.humidity)))}%<span class="small">Average</span></dd></div>
                <div><dt>Sunrise and sunset</dt><dd class="num">{localTime(day.sunrise, true)}<span class="small num">Sets {localTime(day.sunset, true)}</span></dd></div>
              </dl>
              {#if hrs.length}
                <h3 class="sub-h">Hour by hour</h3>
                <HourStrip hours={i === 0 ? hrs : hrs.filter((h) => Number(h.time.slice(11, 13)) >= 5)} compact nowFirst={i === 0} label="Hourly forecast for {dayName(day.date, i)}, scrolls sideways" />
              {/if}
              {#if rs.length}
                <h3 class="sub-h">Good for getting outside</h3>
                <Ratings ratings={rs} compact />
              {/if}
            </div>
          {/if}
        </details>
      </li>
    {/each}
  </ul>

  <div class="section-head"><h2>More from official sources</h2></div>
  <ul class="links card">
    <li><a href="https://www.metservice.com/warnings/home" target="_blank" rel="noopener noreferrer"><span>MetService warnings and watches</span><Icon name="external" size={16} /></a></li>
    <li><a href="https://www.metservice.com/maps-radar/rain-radar/all-new-zealand" target="_blank" rel="noopener noreferrer"><span>MetService rain radar</span><Icon name="external" size={16} /></a></li>
    <li><a href="https://www.checkitsalright.nz/" target="_blank" rel="noopener noreferrer"><span>Fire danger and restrictions</span><Icon name="external" size={16} /></a></li>
  </ul>

  <h2 class="group-label">Your home spot</h2>
  <p class="footnote">Sets the weather on every page, local news and alerts. Saved on this device only.</p>
  <TownPicker id="weather-town" />

  <p class="footnote end">
    Forecast updated <span class="num">{clock(wx.fetched)}</span>. Weather: <a class="inline" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo.com</a> (CC BY 4.0).
    Not an official warning service: severe weather warnings come from MetService and show at the top of the app.
  </p>
{/if}

<style>
  .places { display: flex; flex-wrap: wrap; gap: var(--s2); margin: var(--s2) 0 var(--s3); }
  .places .chip { gap: 6px; }
  .saved-chip { display: inline-flex; align-items: center; }
  .saved-chip .chip { border-top-right-radius: 0; border-bottom-right-radius: 0; padding-right: 10px; }
  .rm { min-height: 36px; width: 36px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--sep); border-left: 0;
    border-radius: 0 999px 999px 0; background: var(--card); color: var(--label2); position: relative; }
  .rm::after { content: ''; position: absolute; inset: -4px 0; }
  .rm:hover { color: var(--red); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--s2); margin-top: var(--s3); }
  .act { min-height: 44px; padding: 0 var(--s4); border-radius: 12px; background: var(--tint-bg); color: var(--tint); font-weight: 600; font-size: calc(15rem / 17); }
  .now { margin-top: var(--s4); padding: var(--s4); }
  .main { display: flex; align-items: center; gap: var(--s4); }
  .main p { margin: 0; }
  .temp { font-size: calc(56rem / 17); font-weight: 700; line-height: 1; letter-spacing: -0.02em; }
  .desc { font-size: calc(19rem / 17); font-weight: 600; margin-top: var(--s1) !important; }
  .sub { font-size: calc(15rem / 17); color: var(--label2); margin-top: 2px !important; }
  .facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--s2); margin: var(--s4) 0 0; }
  .facts div { background: var(--card); border-radius: 12px; padding: var(--s3); }
  dt { font-size: calc(14rem / 17); color: var(--label2); font-weight: 500; }
  dd { margin: 2px 0 0; font-size: calc(17rem / 17); font-weight: 600; }
  .small { display: block; font-size: calc(14rem / 17); font-weight: 400; color: var(--label2); margin-top: 2px; }

  .days { list-style: none; margin: 0; padding: 0 var(--s4); background: var(--bg2); border-radius: var(--radius); }
  .days li { border-top: 1px solid var(--sep); }
  summary { list-style: none; cursor: pointer; padding: var(--s3) 0; border-radius: 8px; }
  summary::-webkit-details-marker { display: none; }
  summary:focus-visible { outline: 3px solid var(--tint); outline-offset: 2px; }
  .chev { color: var(--label3); display: inline-flex; transition: transform 0.2s ease-out; }
  details[open] .chev { transform: rotate(180deg); }
  .detail { padding: 0 0 var(--s4); display: flex; flex-direction: column; gap: var(--s2); }
  .facts.compact { margin: 0; }
  .sub-h { margin: var(--s3) 0 0; font-size: calc(15rem / 17); font-weight: 600; }
  .when { margin: calc(-1 * var(--s2)) 0 var(--s3); font-size: calc(15rem / 17); color: var(--label2); }
  .footnote.top { margin: calc(-1 * var(--s2)) 0 var(--s3); }
  .days li:first-child { border-top: 0; }
  .row { display: grid; grid-template-columns: 4.5em 4.5em 1fr 18px; align-items: center; gap: var(--s3); }
  .dn { font-weight: 600; }
  .di { display: inline-flex; align-items: center; gap: var(--s1); }
  .dr { font-size: calc(14rem / 17); color: var(--tint); font-weight: 600; }
  .range { display: grid; grid-template-columns: 2.6em 1fr 2.6em; align-items: center; gap: var(--s2); }
  .lo { color: var(--label2); text-align: right; }
  .hi { font-weight: 650; }
  .bar { position: relative; height: 6px; border-radius: 3px; background: var(--bg3); }
  .bar span { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(to right, var(--tint), var(--orange-line)); }
  .more { display: flex; flex-wrap: wrap; gap: 2px var(--s3); margin: var(--s1) 0 0; font-size: calc(14rem / 17); color: var(--label2); }
  .strong { color: var(--orange); font-weight: 600; }

  .links { list-style: none; margin: 0; padding: 0 var(--s4); }
  .links a { display: flex; justify-content: space-between; align-items: center; gap: var(--s3); min-height: 48px; border-top: 1px solid var(--sep); }
  .links li:first-child a { border-top: 0; }
  .links a :global(svg) { color: var(--label3); flex: none; }
  .end { margin: var(--s6) 0 var(--s2); line-height: 1.5; }
  @media (min-width: 1100px) { .now, .days, .links { max-width: 760px; } }
</style>
