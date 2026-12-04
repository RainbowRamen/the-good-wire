<script lang="ts">
  // Conditions for running, walking, cycling and gardening: a word, four bars and the best time.
  // The word always says the rating; the bars and colour only repeat it.
  import type { Rating } from '../lib/activity.ts';
  import Icon from './Icon.svelte';
  let { ratings, compact = false }: { ratings: Rating[]; compact?: boolean } = $props();
</script>

<ul class="ratings" class:compact>
  {#each ratings as a (a.id)}
    <li class="l{a.level}">
      <span class="ic"><Icon name={a.icon} size={compact ? 20 : 24} /></span>
      <span class="body">
        <span class="name">{a.name}</span>
        <span class="word">{a.word}
          <span class="bars" aria-hidden="true">{#each [1, 2, 3, 4] as n (n)}<i class:on={n <= a.level}></i>{/each}</span>
        </span>
        <span class="note">Best <span class="num">{a.best}</span>{#if a.why && a.level < 4}. {a.why}{/if}</span>
      </span>
    </li>
  {/each}
</ul>

<style>
  .ratings { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(140px, 40%), 1fr)); gap: var(--s2); }
  li { display: flex; gap: var(--s2); align-items: flex-start; background: var(--bg2); border-radius: 12px; padding: var(--s3); }
  .compact li { background: var(--card); }
  .ic { flex: none; color: var(--label2); margin-top: 1px; }
  .l4 .ic, .l3 .ic { color: var(--green); }
  .body { display: flex; flex-direction: column; min-width: 0; }
  .name { font-size: calc(14rem / 17); color: var(--label2); font-weight: 500; }
  .word { font-size: calc(17rem / 17); font-weight: 650; display: inline-flex; align-items: center; gap: var(--s2); }
  .l4 .word, .l3 .word { color: var(--green); }
  .bars { display: inline-flex; gap: 2px; }
  .bars i { width: 6px; height: 12px; border-radius: 2px; background: var(--bg3); }
  .compact .bars i { background: var(--sep); }
  .bars i.on { background: currentColor; }
  .note { font-size: calc(14rem / 17); color: var(--label2); margin-top: 2px; }
</style>
