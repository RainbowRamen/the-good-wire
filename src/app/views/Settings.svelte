<script lang="ts">
  // Settings: all saved on this device only.
  import { app, outletName, go } from '../lib/state.svelte.ts';
  import { CATEGORY_LABELS } from '../../shared/classify.ts';
  import { DEFAULT_PREFS } from '../../shared/rank.ts';
  import { LEAN_LABEL, TOPIC_LABEL } from '../lib/format.ts';
  import { LEANS, TOPICS, type Category, type Lean, type OutletRegion, type Topic } from '../../shared/types.ts';
  import TopBar from '../components/TopBar.svelte';
  import TownPicker from '../components/TownPicker.svelte';
  import Icon from '../components/Icon.svelte';

  const p = app.prefs;
  let word = $state('');

  function toggle<T>(list: T[], v: T) {
    const i = list.indexOf(v);
    if (i >= 0) list.splice(i, 1); else list.push(v);
  }
  function addWord(e: Event) {
    e.preventDefault();
    const w = word.trim().toLowerCase();
    if (w && !p.mutedTopics.includes(w)) p.mutedTopics.push(w);
    word = '';
  }
  const REGION_LABEL: Record<OutletRegion, string> = { nz: 'New Zealand', au: 'Australia', world: 'World' };
  const goodWords = (v: number) => (v < 0.2 ? 'A little' : v < 0.5 ? 'Some' : v < 0.8 ? 'Plenty' : 'Lots');
  // Topic chips in three small groups, so the list is easy to scan.
  const CAT_GROUPS: { title: string; cats: Category[] }[] = [
    { title: 'News', cats: ['politics', 'business', 'crime', 'education', 'transport'] },
    { title: 'Life and leisure', cats: ['sport', 'entertainment', 'health', 'tech', 'science', 'games'] },
    { title: 'Places and communities', cats: ['environment', 'weather', 'rural', 'maori', 'pacific'] },
  ];
  // The last switch in a group stays on, so pages never go empty by accident.
  const lastOn = <T,>(list: T[], v: T) => list.length === 1 && list[0] === v;
  function reset() {
    if (confirm('Reset all settings on this device? Saved stories are kept.')) Object.assign(app.prefs, structuredClone(DEFAULT_PREFS));
  }
</script>

<TopBar title="Settings" subtitle="Saved on this device only, with no account" back="today" showWeather={false} showUpdated={false} />

<h2 class="lbl">You</h2>
<TownPicker id="settings-town" />

<h2 class="lbl">How the news feels</h2>
<div class="group">
  <label class="row">
    <span><strong>Calm mode</strong><span class="help">No large photos; upsetting stories move lower unless they're major or local. Alerts are always shown.</span></span>
    <input type="checkbox" role="switch" bind:checked={p.calm} />
  </label>
  <div class="row col">
    <label for="good"><strong>Good news</strong><span class="help">How much uplifting news to mix in: <b>{goodWords(p.goodLevel)}</b></span></label>
    <div class="slider"><span aria-hidden="true">Less</span><input id="good" type="range" min="0" max="1" step="0.1" bind:value={p.goodLevel} aria-valuetext={goodWords(p.goodLevel)} /><span aria-hidden="true">More</span></div>
  </div>
  <label class="row">
    <span><strong>Hide stories that may need a subscription</strong><span class="help">When The Press or The Post is the only outlet covering a story. If a free outlet covers it too, you'll see the free one either way.</span></span>
    <input type="checkbox" role="switch" bind:checked={p.hidePaywalled} />
  </label>
  <label class="row">
    <span><strong>Fewer celebrity &amp; entertainment stories</strong></span>
    <input type="checkbox" role="switch" bind:checked={p.reduceCeleb} />
  </label>
</div>

<h2 class="lbl">Lean</h2>
<div class="group">
  {#each LEANS as l (l)}
    <label class="row"><span>{LEAN_LABEL[l]}</span><input type="checkbox" role="switch" checked={p.leans.includes(l)} disabled={lastOn(p.leans, l)} onchange={() => toggle<Lean>(p.leans, l)} /></label>
  {/each}
</div>
<p class="foot">At least one stays on. Lean is rated per outlet. <button class="link" onclick={() => go('sources')}>See every rating and why</button></p>

<h2 class="lbl">Regions</h2>
<div class="group">
  {#each ['nz', 'au', 'world'] as const as r (r)}
    <label class="row"><span>{REGION_LABEL[r]}</span><input type="checkbox" role="switch" checked={p.regions.includes(r)} disabled={lastOn(p.regions, r)} onchange={() => toggle<OutletRegion>(p.regions, r)} /></label>
  {/each}
</div>
<p class="foot">At least one stays on.</p>

<h2 class="lbl">Interests</h2>
<div class="group">
  {#each TOPICS as t (t)}
    <label class="row"><span>{TOPIC_LABEL[t]}</span><input type="checkbox" role="switch" checked={p.interests.includes(t)} disabled={lastOn(p.interests, t)} onchange={() => toggle<Topic>(p.interests, t)} /></label>
  {/each}
</div>
<p class="foot">At least one stays on.</p>

<h2 class="lbl">Hide topics</h2>
<p class="foot">Tap a topic to hide stories about it. Hidden topics show <Icon name="hidden" size={14} /> and a dark fill. Alerts are never hidden.</p>
{#each CAT_GROUPS as grp (grp.title)}
  <h3 class="sub-lbl">{grp.title}</h3>
  <div class="chip-row wrap" role="group" aria-label={grp.title}>
    {#each grp.cats as c (c)}
      {@const hidden = p.mutedTopics.includes(c)}
      <button class="chip" aria-pressed={hidden} onclick={() => toggle<string>(p.mutedTopics, c)}>
        {#if hidden}<Icon name="hidden" size={16} />{/if}{CATEGORY_LABELS[c]}<span class="visually-hidden">{hidden ? ', hidden' : ''}</span>
      </button>
    {/each}
  </div>
{/each}
<form class="add" onsubmit={addWord}>
  <label class="visually-hidden" for="mute-word">Hide stories containing a word</label>
  <input id="mute-word" name="hide-word" autocomplete="off" placeholder="Hide a word, e.g. rugby…" bind:value={word} />
  <button type="submit" disabled={!word.trim()}>Add</button>
</form>
{#if p.mutedTopics.some((w) => !(w in CATEGORY_LABELS))}
  <div class="chip-row wrap">
    {#each p.mutedTopics.filter((w) => !(w in CATEGORY_LABELS)) as w (w)}
      <button class="chip" aria-pressed="true" onclick={() => toggle<string>(p.mutedTopics, w)} aria-label="Show stories with {w} again"><Icon name="hidden" size={16} />{w}<Icon name="close" size={14} /></button>
    {/each}
  </div>
{/if}

<h2 class="lbl">Muted outlets</h2>
{#if p.mutedOutlets.length === 0}
  <p class="foot">None. To mute one, tap ••• on any story.</p>
{:else}
  <div class="group">
    {#each p.mutedOutlets as id (id)}
      <div class="row"><span>{outletName(id)}</span><button class="link" onclick={() => toggle<string>(p.mutedOutlets, id)}>Unmute</button></div>
    {/each}
  </div>
{/if}

<h2 class="lbl">About</h2>
<div class="group">
  <a class="row" href="#/sources"><span>Sources &amp; lean notes</span><Icon name="chevron" size={18} /></a>
  <a class="row" href="#/feeds"><span>Feed health</span><span class="value">{app.status ? `${app.status.feedsOk} of ${app.status.feedsTotal} OK` : ''} <Icon name="chevron" size={18} /></span></a>
  <button class="row" onclick={reset}><span class="danger">Reset settings</span></button>
</div>
<p class="foot credits">
  The Good Wire shows only headlines, short snippets and links; tap through to read on each outlet's own site.
  Not an official warning system: official alerts come by Emergency Mobile Alert.
</p>
<ul class="foot credit-list">
  <li>Weather: Open-Meteo.com (CC BY 4.0)</li>
  <li>Warnings © MetService (CC BY 4.0)</li>
  <li>Quakes: GeoNet (CC BY 3.0 NZ)</li>
  <li>Traffic: NZTA Waka Kotahi</li>
  <li>Emergency alerts: NEMA</li>
</ul>

<style>
  .lbl { font-size: calc(15rem / 17); font-weight: 600; color: var(--label2); margin: 26px 4px 6px; }
  .group { background: var(--bg2); border-radius: 12px; overflow: hidden; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; min-height: 52px; border-top: 1px solid var(--sep); width: 100%; text-align: left; font-size: calc(17rem / 17); }
  .group > :first-child { border-top: 0; }
  .row.col { flex-direction: column; align-items: stretch; }
  .row strong { font-weight: 500; display: block; }
  .help { display: block; font-size: calc(14rem / 17); color: var(--label2); margin-top: 2px; line-height: 1.35; }
  .value { color: var(--label3); display: inline-flex; align-items: center; gap: 4px; font-size: calc(15rem / 17); }
  .row :global(svg) { color: var(--label3); }
  input[type='checkbox'] { appearance: none; width: 51px; height: 31px; border-radius: 16px; background: var(--bg3); position: relative; flex: none; cursor: pointer; transition: background 0.2s; }
  input[type='checkbox']::after { content: ''; position: absolute; top: 2px; left: 2px; width: 27px; height: 27px; border-radius: 50%; background: #fff; box-shadow: 0 2px 4px rgba(0,0,0,.25); transition: left 0.2s; }
  input[type='checkbox']:checked { background: var(--switch-on); }
  input[type='checkbox']:checked::after { left: 22px; }
  input[type='checkbox']:disabled { opacity: 0.5; cursor: not-allowed; }
  .sub-lbl { font-size: calc(14rem / 17); font-weight: 600; color: var(--label2); margin: 12px 4px 2px; }
  .chip :global(svg) { margin-right: 4px; }
  .credit-list { list-style: none; padding: 0; margin-top: 4px; line-height: 1.6; }
  .slider { display: flex; align-items: center; gap: 10px; font-size: calc(14rem / 17); color: var(--label2); }
  .slider input { flex: 1; accent-color: var(--switch-on); min-height: 44px; }
  .foot { font-size: calc(13rem / 17); color: var(--label3); margin: 6px 4px; }
  .wrap { flex-wrap: wrap; overflow: visible; }
  .add { display: flex; gap: 8px; margin: 4px 0; }
  .add input { flex: 1; min-height: 44px; border: 1px solid var(--sep); border-radius: 10px; padding: 0 12px; background: var(--card); }
  .add button { min-height: 44px; padding: 0 16px; border-radius: 10px; background: var(--fill); color: #fff; font-weight: 600; }
  .add button:disabled { opacity: 0.4; }
  .danger { color: var(--red); }
  .credits { margin-top: 18px; line-height: 1.5; }
</style>
