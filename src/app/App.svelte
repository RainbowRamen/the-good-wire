<script lang="ts">
  // App shell: bottom tab bar (phone), top tabs (tablet), sidebar + right column (desktop).
  import { app, go, town } from './lib/state.svelte.ts';
  import { news, loadHome, loadAlerts } from './lib/news.svelte.ts';
  import { goodGroups, rank, homeDigest, without, digestIds } from './lib/derive.ts';
  import Today from './views/Today.svelte';
  import Local from './views/Local.svelte';
  import Section from './views/Section.svelte';
  import Browse from './views/Browse.svelte';
  import Saved from './views/Saved.svelte';
  import Search from './views/Search.svelte';
  import Settings from './views/Settings.svelte';
  import Sources from './views/Sources.svelte';
  import Feeds from './views/Feeds.svelte';
  import WeatherPage from './views/WeatherPage.svelte';
  import StorySheet from './components/StorySheet.svelte';
  import Weather from './components/Weather.svelte';
  import GoodRow from './components/GoodRow.svelte';
  import StoryCard from './components/StoryCard.svelte';
  import Icon from './components/Icon.svelte';
  import Toast from './components/Toast.svelte';
  import { alertsForTown } from '../shared/alerts.ts';

  let width = $state(window.innerWidth);
  const desktop = $derived(width >= 1100);
  const tablet = $derived(width >= 768 && width < 1100);

  // Load news when the app opens or the town changes; alerts every 5 minutes; news every 15.
  $effect(() => { void town().region; loadHome(); });
  $effect(() => {
    loadAlerts();
    const a = setInterval(loadAlerts, 5 * 60_000);
    const n = setInterval(() => { if (document.visibilityState === 'visible') loadHome(); }, 15 * 60_000);
    const vis = () => { if (document.visibilityState === 'visible') { loadAlerts(); } };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(a); clearInterval(n); document.removeEventListener('visibilitychange', vis); };
  });

  const SECTIONS = ['nz', 'opinion', 'interests', 'australia', 'world', 'good'] as const;
  type SectionKey = (typeof SECTIONS)[number];
  const route = $derived(app.route.split('?')[0]);
  const isSection = (r: string): r is SectionKey => (SECTIONS as readonly string[]).includes(r);

  const TABS = [
    { r: 'today', label: 'Today', icon: 'today' },
    { r: 'local', label: 'Local', icon: 'local' },
    { r: 'browse', label: 'Browse', icon: 'browse' },
    { r: 'saved', label: 'Saved', icon: 'saved' },
    { r: 'search', label: 'Search', icon: 'search' },
  ];
  const TOP_TABS = [
    { r: 'today', label: 'Today' }, { r: 'local', label: 'Local' }, { r: 'opinion', label: 'Opinion' }, { r: 'interests', label: 'Interests' },
    { r: 'australia', label: 'Australia' }, { r: 'world', label: 'World' }, { r: 'good', label: 'Good news' }, { r: 'saved', label: 'Saved' },
  ];
  const SIDE = [
    { r: 'today', label: 'Today', icon: 'today' }, { r: 'local', label: 'Local', icon: 'local' }, { r: 'nz', label: 'New Zealand', icon: 'paper' },
    { r: 'opinion', label: 'Opinion', icon: 'bubble' }, { r: 'interests', label: 'Interests', icon: 'spark' }, { r: 'australia', label: 'Australia', icon: 'compass' },
    { r: 'world', label: 'World', icon: 'globe' }, { r: 'good', label: 'Good news', icon: 'leaf' }, { r: 'weather', label: 'Weather', icon: 'partly' },
  ];
  const browseRoutes = ['browse', 'nz', 'opinion', 'interests', 'australia', 'world', 'good', 'sources', 'weather'];
  const activeTab = $derived(browseRoutes.includes(route) ? 'browse' : ['settings', 'feeds'].includes(route) ? '' : route);

  // Right-hand column on desktop. On Today it leaves out what the digest already shows.
  const shown = $derived(route === 'today' && news.home ? digestIds(homeDigest(news.home, app.prefs)) : new Set<string>());
  const good = $derived(news.home ? without(goodGroups(news.home.goodnews, [...news.home.nz, ...news.home.local], app.prefs), shown) : []);
  const world = $derived(news.home ? without(rank(news.home.world, app.prefs), shown).slice(0, 4) : []);
  // Settings-style pages read better at a comfortable width on big screens.
  const narrow = $derived(['settings', 'sources', 'feeds', 'saved'].includes(route));
  // Each page starts with the right-hand column scrolled to the top (weather and alerts first).
  let rail: HTMLElement | undefined = $state();
  $effect(() => { void route; if (rail) rail.scrollTop = 0; });
  const nearby = $derived(alertsForTown(app.alerts, town(), Date.now()));
</script>

<svelte:window bind:innerWidth={width} />

<a class="skip" href="#main">Skip to content</a>

<div class="shell" class:desktop class:tablet>
  {#if desktop}
    <nav class="side" aria-label="Sections">
      <div class="brand" translate="no">The Good Wire</div>
      <a class="search-link" href="#/search"><Icon name="search" size={18} />Search 30 days of news</a>
      {#each SIDE as it (it.r)}
        <a href="#/{it.r}" class="nv" aria-current={route === it.r ? 'page' : undefined}><Icon name={it.icon} size={20} />{it.label}</a>
      {/each}
      <div class="sep"></div>
      <a href="#/saved" class="nv" aria-current={route === 'saved' ? 'page' : undefined}><Icon name="saved" size={20} />Saved {#if app.saved.length}<span class="count num">{app.saved.length}</span>{/if}</a>
      <a href="#/settings" class="nv" aria-current={route === 'settings' ? 'page' : undefined}><Icon name="settings" size={20} />Settings</a>
      <a href="#/sources" class="nv" aria-current={route === 'sources' ? 'page' : undefined}><Icon name="info" size={20} />Sources &amp; leans</a>
    </nav>
  {/if}

  {#if tablet}
    <nav class="toptabs" aria-label="Sections">
      {#each TOP_TABS as t (t.r)}
        <a href="#/{t.r}" aria-current={route === t.r ? 'page' : undefined}>{t.label}</a>
      {/each}
      <a href="#/search" aria-label="Search" aria-current={route === 'search' ? 'page' : undefined}><Icon name="search" size={18} /></a>
    </nav>
  {/if}

  <main id="main" tabindex="-1" class:narrow>
    {#if route === 'today'}<Today wide={desktop} />
    {:else if route === 'local'}<Local />
    {:else if isSection(route)}<Section section={route} />
    {:else if route === 'browse'}<Browse />
    {:else if route === 'saved'}<Saved />
    {:else if route === 'search'}<Search />
    {:else if route === 'settings'}<Settings />
    {:else if route === 'sources'}<Sources />
    {:else if route === 'feeds'}<Feeds />
    {:else if route === 'weather'}<WeatherPage />
    {:else}<Today wide={desktop} />{/if}
  </main>

  {#if desktop}
    <aside class="rail" aria-label="Weather, alerts and good news" bind:this={rail}>
      {#if route !== 'weather'}<Weather mode="card" />{/if}
      <section class="card roads">
        <div class="k">Roads &amp; alerts near you</div>
        {#if nearby.length === 0}
          <p class="ok"><Icon name="check" size={16} /> No official alerts for {town().name}</p>
        {:else}
          <ul>{#each nearby.slice(0, 4) as p (p.alert.id)}<li><span>{p.alert.title}</span><span class="src">{p.alert.issuer}</span></li>{/each}</ul>
        {/if}
        <a class="link" href="#/local">Local official links</a>
      </section>
      {#if route !== 'good'}
        <div class="section-head"><h2>Good news corner</h2><a href="#/good">More</a></div>
        <div class="good-slot"><GoodRow groups={good.slice(0, 4)} vertical /></div>
      {/if}
      {#if route !== 'world'}
        <div class="section-head"><h2>World</h2><a href="#/world">See all</a></div>
        {#each world as g (g.id)}<StoryCard group={g} variant="compact" />{/each}
      {/if}
    </aside>
  {/if}
</div>

{#if !desktop && !tablet}
  <nav class="tabbar" aria-label="Main">
    {#each TABS as t (t.r)}
      <a href="#/{t.r}" aria-current={activeTab === t.r ? 'page' : undefined}><Icon name={t.icon} size={24} /><span>{t.label}</span></a>
    {/each}
  </nav>
{/if}

<StorySheet />
{#if !app.sheet}<Toast />{/if}

<style>
  .skip { position: absolute; left: -999px; top: 8px; background: var(--card); padding: 8px 12px; border-radius: 8px; z-index: 100; }
  .skip:focus { left: 8px; }
  .shell { max-width: 720px; margin: 0 auto; padding: 0 16px calc(var(--tabbar-h) + var(--safe-bottom) + 24px); }
  main { outline: none; min-width: 0; }
  .shell.tablet { max-width: 1000px; padding: 0 28px 40px; }
  .shell.desktop { max-width: 1440px; display: grid; grid-template-columns: 236px minmax(0, 1fr) 340px; gap: 0; padding: 0; }
  .desktop main { padding: 8px 32px 48px; }
  .desktop main.narrow > :global(*) { max-width: 680px; }

  .tabbar { position: fixed; left: 0; right: 0; bottom: 0; z-index: 20; display: flex; justify-content: space-around; padding: 6px 4px calc(4px + var(--safe-bottom));
    background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: saturate(180%) blur(20px); -webkit-backdrop-filter: saturate(180%) blur(20px); border-top: 1px solid var(--sep); }
  .tabbar a { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 48px; font-size: min(calc(11rem / 17), 13px); color: var(--label3); font-weight: 500; }
  .tabbar a[aria-current='page'] { color: var(--tint); }

  .toptabs { position: sticky; top: 0; z-index: 20; display: flex; gap: 4px; justify-content: center; flex-wrap: wrap; padding: calc(var(--safe-top) + 8px) 0 8px;
    background: color-mix(in srgb, var(--bg) 90%, transparent); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
  .toptabs a { min-height: 40px; display: inline-flex; align-items: center; padding: 0 14px; border-radius: 999px; font-size: calc(15rem / 17); color: var(--label2); }
  .toptabs a[aria-current='page'] { background: var(--bg2); color: var(--label); font-weight: 650; }

  .side { position: sticky; top: 0; height: 100dvh; overflow-y: auto; padding: 20px 14px; border-right: 1px solid var(--sep); background: var(--bg); }
  .brand { font-size: calc(20rem / 17); font-weight: 750; margin: 4px 10px 16px; }
  .search-link { display: flex; align-items: center; gap: 8px; background: var(--bg2); border-radius: 10px; min-height: 40px; padding: 0 12px; color: var(--label3); font-size: calc(15rem / 17); margin-bottom: 12px; }
  .nv { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 12px; border-radius: 10px; font-size: calc(16rem / 17); color: var(--label2); }
  .nv:hover { background: var(--bg2); }
  .nv[aria-current='page'] { background: var(--tint-bg); color: var(--tint); font-weight: 650; }
  .count { margin-left: auto; background: var(--bg3); border-radius: 999px; padding: 0 8px; font-size: calc(13rem / 17); color: var(--label2); }
  .sep { height: 1px; background: var(--sep); margin: 10px 6px; }

  .rail { position: sticky; top: 0; height: 100dvh; overflow-y: auto; padding: 20px 20px 40px; border-left: 1px solid var(--sep); }
  .roads { margin-top: 14px; min-height: 132px; }
  /* Reserve room so the column doesn't jump when stories arrive. */
  .good-slot { min-height: 480px; }
  .rail > :global(.wx-card) { min-height: 300px; }
  .roads .k { font-size: calc(15rem / 17); font-weight: 600; color: var(--label2); margin-bottom: 6px; }
  .roads ul { list-style: none; margin: 0; padding: 0; }
  .roads li { display: grid; gap: 2px; padding: 8px 0; border-top: 1px solid var(--sep); font-size: calc(14rem / 17); }
  .roads li:first-child { border-top: 0; }
  .roads .src { font-size: var(--meta); color: var(--label3); }
  .ok { display: flex; align-items: center; gap: 6px; font-size: calc(15rem / 17); color: var(--green); margin: 4px 0; }

</style>
