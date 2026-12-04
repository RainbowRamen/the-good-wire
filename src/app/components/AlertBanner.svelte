<script lang="ts">
  // Official alerts for your town. Never hidden (calm mode doesn't affect it). Text is word for word.
  import { alertsForTown, isBannerAlert } from '../../shared/alerts.ts';
  import { app, town } from '../lib/state.svelte.ts';
  import { clock } from '../lib/format.ts';
  import Icon from './Icon.svelte';

  let { compact = false }: { compact?: boolean } = $props();
  let open = $state(false);

  const placed = $derived(alertsForTown(app.alerts, town(), Date.now()));
  const banner = $derived(placed.filter((p) => isBannerAlert(p.alert)));
  const others = $derived(placed.filter((p) => !isBannerAlert(p.alert)));
  const top = $derived(banner[0]?.alert);
  // Level in words, never colour alone (MASTER.md §2).
  const levelWord = (a: { level: string; kind: string }) =>
    a.kind === 'road' ? 'Road closure' : a.kind === 'quake' ? 'Earthquake' :
    a.level === 'red' ? 'Red warning' : a.level === 'orange' ? 'Orange warning' : a.level === 'yellow' ? 'Watch' : 'Notice';
  const icon = (k: string) => (k === 'road' ? 'road' : k === 'quake' ? 'quake' : 'warning');
</script>

{#if top}
  <section class="alert {top.level} {top.kind}" class:compact aria-label="Official alert">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <Icon name={icon(top.kind)} size={20} />
      <span class="title"><span class="lvl">{levelWord(top)}: </span>{top.title}{top.area && top.kind !== 'road' ? `: ${top.area}` : ''}</span>
      <span class="more">{placed.length > 1 ? `+${placed.length - 1}` : ''} <Icon name={open ? 'chevron-down' : 'chevron'} size={16} /></span>
    </button>
    {#if !compact || open}
      <p class="desc">{top.description}</p>
      <p class="meta"><span>Issued by {top.issuer}</span>{#if top.onset}<span>From <span class="num">{clock(top.onset)}</span></span>{/if}{#if top.expires}<span>Until <span class="num">{clock(top.expires)}</span></span>{/if}<a href={top.url} target="_blank" rel="noopener noreferrer">Official details</a></p>
    {/if}
    {#if open && placed.length > 1}
      <ul class="list">
        {#each placed.slice(1) as p (p.alert.id)}
          <li class={p.alert.level}>
            <strong><span class="lvl">{levelWord(p.alert)}: </span>{p.alert.title}</strong>
            <span>{p.alert.description}</span>
            <span class="meta"><span>{p.alert.issuer}</span><a href={p.alert.url} target="_blank" rel="noopener noreferrer">Details</a></span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{:else if others.length}
  <section class="alert quiet" aria-label="Notices near you">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <Icon name={icon(others[0].alert.kind)} size={18} />
      <span class="title">{others.length} notice{others.length > 1 ? 's' : ''} near you: {others[0].alert.title}</span>
      <span class="more"><Icon name={open ? 'chevron-down' : 'chevron'} size={16} /></span>
    </button>
    {#if open}
      <ul class="list">
        {#each others as p (p.alert.id)}
          <li class={p.alert.level}><strong><span class="lvl">{levelWord(p.alert)}: </span>{p.alert.title}</strong><span>{p.alert.description}</span>
            <span class="meta"><span>{p.alert.issuer}</span><a href={p.alert.url} target="_blank" rel="noopener noreferrer">Details</a></span></li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  .alert { border-radius: var(--radius); padding: 6px 14px 10px; margin: 6px 0 10px; border: 1.5px solid var(--orange-line); background: var(--orange-bg); color: var(--label); }
  .alert.red { border-color: var(--red); background: var(--red-bg); }
  .alert.yellow, .alert.quiet { border-color: var(--yellow-line); background: var(--yellow-bg); }
  .head { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; min-height: 44px; }
  .orange .head { color: var(--orange); } .red .head { color: var(--red); }
  .title { flex: 1; font-weight: 650; font-size: calc(16rem / 17); line-height: 1.3; color: var(--label); }
  .more { display: inline-flex; align-items: center; gap: 2px; font-size: calc(13rem / 17); color: var(--label2); }
  .desc { margin: 4px 0 0; font-size: calc(15rem / 17); line-height: 1.4; }
  .meta { display: flex; flex-wrap: wrap; gap: 2px var(--s3); margin: 4px 0 0; font-size: var(--meta); color: var(--label2); }
  .lvl { font-weight: 700; }
  .meta a { display: inline-flex; align-items: center; min-height: 24px; }
  .meta a { text-decoration: underline; }
  .list { list-style: none; margin: 10px 0 2px; padding: 0; display: grid; gap: 8px; }
  .list li { display: grid; gap: 2px; padding: 8px 10px; border-radius: 10px; background: var(--card); font-size: calc(14rem / 17); }
  .list li span:not(.meta) { color: var(--label2); }
</style>
