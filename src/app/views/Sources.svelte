<script lang="ts">
  // Every outlet, with its lean, where the rating comes from, and a note explaining it.
  import { outlets } from '../lib/state.svelte.ts';
  import { LEAN_LABEL, basisLabel } from '../lib/format.ts';
  import TopBar from '../components/TopBar.svelte';

  const all = Object.values(outlets).sort((a, b) => a.name.localeCompare(b.name));
  const GROUPS = [
    { key: 'nz-news', title: 'New Zealand news', test: (o: (typeof all)[0]) => o.region === 'nz' && !['opinion', 'blog', 'newsletter', 'tech', 'science', 'games'].includes(o.type) },
    { key: 'nz-opinion', title: 'Opinion & commentary', test: (o: (typeof all)[0]) => ['opinion', 'blog', 'newsletter'].includes(o.type) },
    { key: 'interests', title: 'Technology, science & games', test: (o: (typeof all)[0]) => ['tech', 'science', 'games'].includes(o.type) },
    { key: 'au', title: 'Australia', test: (o: (typeof all)[0]) => o.region === 'au' && !['tech', 'science', 'games'].includes(o.type) },
    { key: 'world', title: 'World, reads & good news', test: (o: (typeof all)[0]) => o.region === 'world' && !['tech', 'science', 'games'].includes(o.type) },
  ];
  const PAYWALL = { free: 'Free', rules: 'Free stories only (paid ones hidden)', maybe: 'May need subscription', partial: 'Free posts only', hard: 'Paid only (off)' } as const;
</script>

<TopBar title="Sources & leans" subtitle="{all.filter((o) => o.enabled).length} outlets" back="browse" showWeather={false} showUpdated={false} />
<p class="intro">Lean is rated per outlet, not per story. Each rating says where it comes from. Ratings marked “Editor's assessment” are our own judgement. Outlets without enough evidence are marked Unrated. Switched-off outlets are listed at the end of each group.</p>

{#each GROUPS as g (g.key)}
  {@const list = all.filter(g.test).sort((a, b) => Number(b.enabled) - Number(a.enabled))}
  {#if list.length}
    <h2 class="lbl">{g.title}</h2>
    <ul class="list">
      {#each list as o (o.id)}
        <li class:off={!o.enabled}>
          <div class="top">
            <a href={o.homepage} target="_blank" rel="noopener noreferrer"><strong>{o.name}</strong></a>
            <span class="lean {o.lean}">{LEAN_LABEL[o.lean]}</span>
          </div>
          <p class="note">{o.lean_note}</p>
          <p class="meta"><span>{basisLabel(o.lean_basis)}</span><span>{PAYWALL[o.paywall]}</span>{#if !o.enabled}<span class="offtag">Switched off</span>{/if}</p>
        </li>
      {/each}
    </ul>
  {/if}
{/each}

<style>
  .intro { font-size: calc(15rem / 17); color: var(--label2); margin: 4px 0 8px; }
  .lbl { font-size: calc(15rem / 17); font-weight: 600; color: var(--label2); margin: 24px 4px 6px; }
  .list { list-style: none; margin: 0; padding: 0; background: var(--bg2); border-radius: 12px; }
  li { padding: 4px 16px 12px; border-top: 1px solid var(--sep); }
  li:first-child { border-top: 0; }
  /* Switched off: said in words, and the name is quieter. Still readable (no fading). */
  li.off strong { font-weight: 500; color: var(--label2); }
  .offtag { font-weight: 600; color: var(--label2); }
  .top { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
  .top a { display: inline-flex; align-items: center; min-height: 44px; }
  .top a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .note { margin: 4px 0 2px; font-size: calc(15rem / 17); color: var(--label2); line-height: 1.4; }
  .meta { display: flex; flex-wrap: wrap; gap: 2px var(--s3); margin: 0; font-size: var(--meta); color: var(--label3); }
  .lean { font-size: calc(13rem / 17); font-weight: 650; padding: 2px 8px; border-radius: 6px; flex: none; }
  .left { background: var(--lean-left-bg); color: var(--lean-left); }
  .centre { background: var(--lean-centre-bg); color: var(--lean-centre); }
  .right { background: var(--lean-right-bg); color: var(--lean-right); }
  .unrated { border: 1px dashed var(--label3); color: var(--label2); }
</style>
