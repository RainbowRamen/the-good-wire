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
  const icon = (k: string) => (k === 'road' ? 'road' : k === 'quake' ? 'quake' : 'warning');
</script>

{#if top}
  <section class="alert {top.level} {top.kind}" class:compact aria-label="Official alert">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <Icon name={icon(top.kind)} size={20} />
      <span class="title">{top.title}{top.area && top.kind !== 'road' ? `: ${top.area}` : ''}</span>
      <span class="more">{placed.length > 1 ? `+${placed.length - 1}` : ''} <Icon name={open ? 'chevron-down' : 'chevron'} size={16} /></span>
    </button>
    {#if !compact || open}
      <p class="desc">{top.description}</p>
      <p class="meta">Issued by {top.issuer}{top.onset ? ` · from ${clock(top.onset)}` : ''}{top.expires ? ` · until ${clock(top.expires)}` : ''} · <a href={top.url} target="_blank" rel="noopener noreferrer">Official details</a></p>
    {/if}
    {#if open && placed.length > 1}
      <ul class="list">
        {#each placed.slice(1) as p (p.alert.id)}
          <li class={p.alert.level}>
            <strong>{p.alert.title}</strong>
            <span>{p.alert.description}</span>
            <span class="meta">{p.alert.issuer} · <a href={p.alert.url} target="_blank" rel="noopener noreferrer">Details</a></span>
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
          <li class={p.alert.level}><strong>{p.alert.title}</strong><span>{p.alert.description}</span>
            <span class="meta">{p.alert.issuer} · <a href={p.alert.url} target="_blank" rel="noopener noreferrer">Details</a></span></li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  .alert { border-radius: var(--radius); padding: 10px 14px; margin: 6px 0 10px; border: 1px solid var(--orange-line); border-left-width: 5px; background: var(--orange-bg); color: var(--label); }
  .alert.red { border-color: var(--red); background: var(--red-bg); }
  .alert.yellow, .alert.quiet { border-color: var(--yellow-line); background: var(--yellow-bg); }
  .alert.quiet { border-left-width: 1px; }
  .head { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; min-height: 32px; }
  .orange .head { color: var(--orange); } .red .head { color: var(--red); }
  .title { flex: 1; font-weight: 650; font-size: 16px; line-height: 1.3; color: var(--label); }
  .more { display: inline-flex; align-items: center; gap: 2px; font-size: 13px; color: var(--label2); }
  .desc { margin: 4px 0 0; font-size: 15px; line-height: 1.4; }
  .meta { margin: 4px 0 0; font-size: 13px; color: var(--label2); }
  .meta a { text-decoration: underline; }
  .list { list-style: none; margin: 10px 0 2px; padding: 0; display: grid; gap: 8px; }
  .list li { display: grid; gap: 2px; padding: 8px 10px; border-radius: 10px; background: var(--card); font-size: 14px; }
  .list li span:not(.meta) { color: var(--label2); }
</style>
