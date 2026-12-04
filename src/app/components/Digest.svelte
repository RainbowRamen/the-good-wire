<script lang="ts">
  // The short morning digest: five one-line items. Open before midday, folded after.
  import type { DigestItem } from '../../shared/digest.ts';
  import { digestOpenByDefault } from '../../shared/digest.ts';
  import { outletName } from '../lib/state.svelte.ts';
  import Icon from './Icon.svelte';

  let { items }: { items: DigestItem[] } = $props();
  let open = $state(digestOpenByDefault(new Date()));
</script>

{#if items.length}
  <section class="digest" aria-labelledby="digest-h">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <span id="digest-h">{new Date().getHours() < 12 ? 'Morning digest' : 'Today in brief'} · {items.length} things</span>
      <span class="chev" class:open><Icon name="chevron-down" size={18} /></span>
    </button>
    {#if open}
      <ol>
        {#each items as it (it.group.id)}
          <li>
            <span class="label">{it.label}</span>
            <a href={it.group.lead.url} target="_blank" rel="noopener noreferrer">{it.group.lead.title}</a>
            <span class="src">{outletName(it.group.lead.outlet)}</span>
          </li>
        {/each}
      </ol>
    {/if}
  </section>
{/if}

<style>
  .digest { background: var(--bg2); border-radius: var(--radius); padding: 4px 16px 6px; margin-top: 8px; }
  .head { display: flex; width: 100%; justify-content: space-between; align-items: center; min-height: 44px; font-size: 13px; font-weight: 650; color: var(--label2); text-transform: uppercase; letter-spacing: 0.05em; }
  .chev { display: inline-flex; transition: transform 0.2s; transform: rotate(-90deg); }
  .chev.open { transform: none; }
  ol { margin: 0 0 8px; padding: 0; list-style: none; counter-reset: d; }
  li { counter-increment: d; display: grid; grid-template-columns: 22px 1fr; column-gap: 6px; padding: 7px 0; border-top: 1px solid var(--sep); font-size: 16px; line-height: 1.32; }
  li::before { content: counter(d); grid-row: span 3; color: var(--label3); font-variant-numeric: tabular-nums; font-weight: 650; }
  .label { font-size: 12px; font-weight: 650; color: var(--tint); text-transform: uppercase; letter-spacing: 0.04em; }
  a { font-weight: 550; }
  a:hover { text-decoration: underline; }
  .src { font-size: 13px; color: var(--label3); }
  @media (min-width: 1100px) { ol { columns: 2; column-gap: 32px; } li { break-inside: avoid; } }
</style>
