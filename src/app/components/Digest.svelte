<script lang="ts">
  // The short morning digest: five one-line items. Open before midday, folded after.
  import type { DigestItem } from '../../shared/digest.ts';
  import { digestOpenByDefault } from '../../shared/digest.ts';
  import { outletName } from '../lib/state.svelte.ts';
  import Icon from './Icon.svelte';

  let { items }: { items: DigestItem[] } = $props();
  let open = $state(digestOpenByDefault(new Date()));
  const partOfDay = () => { const h = new Date().getHours(); return h < 12 ? 'This morning' : h < 17 ? 'This afternoon' : 'This evening'; };
</script>

{#if items.length}
  <section class="digest" aria-labelledby="digest-h">
    <button class="head" onclick={() => (open = !open)} aria-expanded={open}>
      <span id="digest-h">{partOfDay()}</span>
      <span class="chev" class:open><Icon name="chevron-down" size={18} /></span>
    </button>
    {#if open}
      <ul>
        {#each items as it (it.group.id)}
          <li>
            <a href={it.group.lead.url} target="_blank" rel="noopener noreferrer">{it.group.lead.title}</a>
            <span class="src"><span class="o">{outletName(it.group.lead.outlet)}</span><span class="label">{it.label}</span></span>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
{/if}

<style>
  .digest { background: var(--bg2); border-radius: var(--radius); padding: var(--s1) var(--s4) var(--s2); margin-top: var(--s2); }
  .head { display: flex; width: 100%; justify-content: space-between; align-items: center; min-height: 48px; font-family: var(--serif); font-size: calc(19rem / 17); font-weight: 700; color: var(--label); text-align: left; }
  .chev { color: var(--label3); }
  .chev { display: inline-flex; transition: transform 0.2s; transform: rotate(-90deg); }
  .chev.open { transform: none; }
  /* Not a sequence, so no numbers; the section name sits in the details line, not above the headline. */
  ul { margin: 0 0 var(--s2); padding: 0; list-style: none; }
  li { display: grid; gap: 2px; padding: var(--s3) 0; border-top: 1px solid var(--sep); }
  .label { color: var(--tint); font-weight: 500; }
  a { font-family: var(--serif); font-size: calc(17rem / 17); line-height: 1.3; font-weight: 500; text-wrap: balance; }
  a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .src { display: flex; flex-wrap: wrap; gap: var(--s3); font-size: var(--meta); color: var(--label3); }
  .o { color: var(--label2); font-weight: 500; }
  @media (min-width: 1100px) { ul { columns: 2; column-gap: var(--s7); } li { break-inside: avoid; } }
</style>
