<script lang="ts">
  // Today (home): digest, top NZ stories, good news corner, then tasters of the other sections.
  import { app, go } from '../lib/state.svelte.ts';
  import { news, loadHome } from '../lib/news.svelte.ts';
  import { rank, localGroups, goodGroups, homeDigest, without, digestIds } from '../lib/derive.ts';
  import { longDate } from '../lib/format.ts';
  import TopBar from '../components/TopBar.svelte';
  import StoryCard from '../components/StoryCard.svelte';
  import Digest from '../components/Digest.svelte';
  import GoodRow from '../components/GoodRow.svelte';
  import TownPicker from '../components/TownPicker.svelte';

  let { wide = false }: { wide?: boolean } = $props();

  const h = $derived(news.home);
  const p = $derived(app.prefs);
  const digest = $derived(h ? homeDigest(h, p) : []);
  // Each story appears once on Today: anything in the digest is left out below it.
  const shown = $derived(digestIds(digest));
  const nz = $derived(h ? without(rank(h.nz, p), shown) : []);
  const local = $derived(h ? without(localGroups(h.local, p), shown) : []);
  const world = $derived(h ? without(rank(h.world, p), shown) : []);
  const australia = $derived(h ? rank(h.australia, p) : []);
  const interests = $derived(h ? rank(h.interests, p) : []);
  const good = $derived(h ? without(goodGroups(h.goodnews, [...h.nz, ...h.local], p), shown) : []);
  // The one bold move in the design: a greeting that follows the clock.
  const greeting = () => { const hr = new Date().getHours(); return hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'; };
</script>

<TopBar title={greeting()} subtitle={longDate()} />

{#if !app.welcomed}
  <section class="welcome card">
    <h2>Kia ora! Where are you?</h2>
    <p>Pick your town for local weather, alerts and news. It's saved on this device only, with no account needed.</p>
    <TownPicker id="welcome-town" />
    <button class="done" onclick={() => (app.welcomed = true)}>Done</button>
  </section>
{/if}

{#if news.error && !h}
  <div class="empty" role="alert">{news.error} <button class="link" onclick={loadHome}>Try again</button></div>
{:else if !h}
  <div class="empty" aria-busy="true">Loading today's news…</div>
{:else}
  <Digest items={digest} />

  {#if !wide}
    <!-- Good news comes high on Today (the brief: bias towards showing it). -->
    <div class="section-head"><h2>Good news corner</h2><a href="#/good">More</a></div>
    <GoodRow groups={good} />
  {/if}

  <div class="cols" class:wide>
    <div class="main-col">
      <div class="section-head"><h2>Top in New Zealand</h2><a href="#/nz">See all</a></div>
      {#if nz.length}
        <StoryCard group={nz[0]} variant="lead" />
        {#each nz.slice(1, wide ? 9 : 5) as g (g.id)}<StoryCard group={g} />{/each}
      {:else}<p class="empty">No national stories yet.</p>{/if}
    </div>

    <div class="side-col">
      <div class="section-head"><h2>Near you</h2><a href="#/local">Local</a></div>
      {#each local.slice(0, 3) as g (g.id)}<StoryCard group={g} variant="compact" />{:else}<p class="empty">No local stories in the last few days.</p>{/each}

      {#if !wide}
        <div class="section-head"><h2>Your interests</h2><a href="#/interests">See all</a></div>
        {#each interests.slice(0, 3) as g (g.id)}<StoryCard group={g} showTopic />{/each}

        <div class="section-head"><h2>World</h2><a href="#/world">See all</a></div>
        {#each world.slice(0, 3) as g (g.id)}<StoryCard group={g} />{/each}

        <div class="section-head"><h2>Australia</h2><a href="#/australia">See all</a></div>
        {#each australia.slice(0, 2) as g (g.id)}<StoryCard group={g} variant="compact" />{/each}
      {/if}
    </div>
  </div>

  {#if wide}
    <div class="section-head"><h2>Your interests</h2><a href="#/interests">See all</a></div>
    <div class="tiles">
      {#each interests.slice(0, 4) as g (g.id)}<StoryCard group={g} variant="tile" showTopic />{/each}
    </div>
  {/if}
  <p class="footnote end">Tap a headline to read it on the outlet's own site. <button class="link" onclick={() => go('sources')}>About sources and leans</button></p>
{/if}

<style>
  .welcome { margin: 10px 0; }
  .welcome h2 { margin: 0 0 4px; font-size: calc(20rem / 17); }
  .welcome p { margin: 0 0 12px; color: var(--label2); font-size: calc(15rem / 17); }
  .done { margin-top: 10px; width: 100%; min-height: 48px; border-radius: 12px; background: var(--fill); color: #fff; font-weight: 600; }
  @media (min-width: 768px) and (max-width: 1099px) {
    .cols { display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: start; }
  }
  @media (min-width: 1100px) {
    .cols { display: grid; grid-template-columns: 1.4fr 1fr; gap: 32px; align-items: start; }
  }
  .tiles { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
  .end { margin: 32px 0 8px; }
</style>
