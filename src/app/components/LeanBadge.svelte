<script lang="ts">
  // Shows an outlet's lean and where the rating comes from; tap ⓘ for the explanation.
  import { outlets } from '../lib/state.svelte.ts';
  import { LEAN_LABEL } from '../lib/format.ts';
  import Icon from './Icon.svelte';

  let { outlet, showBasis = true }: { outlet: string; showBasis?: boolean } = $props();
  const o = $derived(outlets[outlet]);
  let open = $state(false);
</script>

{#if o}
  <span class="wrap">
    <span class="lean {o.lean}">{LEAN_LABEL[o.lean]}</span>
    {#if showBasis}
      <button class="basis" aria-expanded={open} onclick={(e) => { e.stopPropagation(); open = !open; }}>
        {o.lean_basis}<Icon name="info" size={14} />
        <span class="visually-hidden">Why is {o.name} rated {LEAN_LABEL[o.lean]}?</span>
      </button>
    {/if}
  </span>
  {#if open}
    <span class="note" role="note"><strong>Why “{LEAN_LABEL[o.lean]}”?</strong> {o.lean_note}
      {#if o.lean_basis.startsWith('Editor')}<em> Editor's assessment, editable in sources.yaml.</em>{/if}</span>
  {/if}
{/if}

<style>
  .wrap { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .lean { font-size: 12px; font-weight: 650; padding: 2px 7px; border-radius: 6px; line-height: 1.35; }
  .left { background: var(--lean-left-bg); color: var(--lean-left); }
  .centre { background: var(--lean-centre-bg); color: var(--lean-centre); }
  .right { background: var(--lean-right-bg); color: var(--lean-right); }
  .unrated { border: 1px dashed var(--label3); color: var(--label2); }
  .basis { font-size: 12px; color: var(--label3); display: inline-flex; align-items: center; gap: 3px; min-height: 28px; }
  .note { display: block; margin: 6px 0 2px; padding: 10px 12px; border-radius: 10px; background: var(--bg2); font-size: 14px; color: var(--label2); line-height: 1.4; }
  .note strong { color: var(--label); }
</style>
