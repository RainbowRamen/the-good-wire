<script lang="ts">
  // Good news corner: a row of uplifting stories you can swipe through.
  import type { StoryGroup } from '../../shared/group.ts';
  import { outletName } from '../lib/state.svelte.ts';
  import { ago } from '../lib/format.ts';
  import Thumb from './Thumb.svelte';

  let { groups, vertical = false }: { groups: StoryGroup[]; vertical?: boolean } = $props();
</script>

{#if groups.length}
  <ul class="good" class:vertical>
    {#each groups as g (g.id)}
      <li>
        <a href={g.lead.url} target="_blank" rel="noopener noreferrer">
          {#if !vertical}<Thumb src={g.lead.image} outlet={g.lead.outlet} size="tile" />{/if}
          <strong>{g.lead.title}</strong>
          <span class="meta"><span>{outletName(g.lead.outlet)}</span><time class="num">{ago(g.lead.published)}</time></span>
        </a>
      </li>
    {/each}
  </ul>
{:else}
  <p class="empty">No good news yet today. Check back soon.</p>
{/if}

<style>
  .good { list-style: none; margin: 0; padding: 2px 0 6px; display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .good::-webkit-scrollbar { display: none; }
  li { flex: 0 0 min(72%, 240px); scroll-snap-align: start; background: var(--green-bg); border-radius: var(--radius); }
  a { display: flex; flex-direction: column; gap: 8px; padding: 10px; height: 100%; }
  strong { font-family: var(--serif); font-size: calc(16rem / 17); line-height: 1.3; font-weight: 500; text-wrap: balance; }
  .meta { display: flex; flex-wrap: wrap; gap: var(--s3); font-size: var(--meta); color: var(--label2); margin-top: auto; }
  .vertical { flex-direction: column; overflow: visible; }
  .vertical li { flex: none; }
</style>
