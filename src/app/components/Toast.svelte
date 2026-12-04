<script lang="ts">
  // The one toast. App shows it normally; the story sheet shows it while open, because an
  // open <dialog> sits above everything else on the page.
  import { app, undoToast } from '../lib/state.svelte.ts';
  let { top = false }: { top?: boolean } = $props();
</script>

{#if app.toast}
  <div class="toast" class:top role="status">
    <span>{app.toast.msg}</span>
    {#if app.toast.undo}<button onclick={undoToast}>Undo</button>{/if}
  </div>
{/if}

<style>
  .toast { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 20px); z-index: 50;
    display: flex; align-items: center; gap: var(--s4); background: var(--label); color: var(--bg); padding: 4px 6px 4px 18px; min-height: 48px;
    border-radius: 14px; font-size: calc(15rem / 17); width: max-content; max-width: calc(100vw - 32px); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25); }
  .toast:not(:has(button)) { padding-right: 18px; }
  button { min-height: 44px; padding: 0 12px; font-weight: 650; color: var(--bg); text-decoration: underline; text-underline-offset: 3px; }
  .top { bottom: auto; top: calc(var(--safe-top) + 12px); }
  @media (min-width: 1100px) { .toast:not(.top) { bottom: 32px; } }
</style>
