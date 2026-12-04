<script lang="ts">
  // Browse: every section in one simple list (phone and tablet).
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';

  const ITEMS = [
    { href: 'nz', title: 'New Zealand', sub: 'National news' },
    { href: 'opinion', title: 'Opinion', sub: 'Commentary with each outlet’s lean' },
    { href: 'interests', title: 'Interests', sub: 'AI, maker, space, health tech, games' },
    { href: 'australia', title: 'Australia', sub: 'Main stories from across the Tasman' },
    { href: 'world', title: 'World', sub: 'Major headlines and interesting reads' },
    { href: 'good', title: 'Good news', sub: 'Uplifting stories' },
    { href: 'weather', title: 'Weather', sub: 'Next 24 hours and 10 days for your town' },
    { href: 'sources', title: 'Sources & leans', sub: 'Every outlet, its lean and why' },
  ];
</script>

<TopBar title="Browse" showUpdated={false} />
<ul class="list">
  {#each ITEMS as it (it.href)}
    <li><a href="#/{it.href}"><span><strong>{it.title}</strong><span class="sub">{it.sub}</span></span><Icon name="chevron" size={18} /></a></li>
  {/each}
</ul>

<style>
  .list { list-style: none; margin: 8px 0; padding: 0; background: var(--bg2); border-radius: var(--radius); }
  li a { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; min-height: 60px; border-top: 1px solid var(--sep); }
  li:first-child a { border-top: 0; }
  strong { display: block; font-size: calc(17rem / 17); font-weight: 600; }
  .sub { font-size: calc(14rem / 17); color: var(--label2); }
  li a :global(svg) { color: var(--label3); flex: none; }
</style>
