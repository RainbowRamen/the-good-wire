<script lang="ts">
  // Saved for later: kept on this device until you remove them (not deleted after 30 days).
  import { app, outletName, toggleSaved } from '../lib/state.svelte.ts';
  import { ago } from '../lib/format.ts';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
</script>

<TopBar title="Saved" subtitle="Kept on this device until you remove them" />
{#if app.saved.length === 0}
  <div class="empty">
    <Icon name="saved" size={36} />
    <p>Nothing saved yet. Tap ••• on any story and choose Save.</p>
  </div>
{:else}
  <ul class="list">
    {#each app.saved as item (item.story.id)}
      <li>
        <a href={item.story.url} target="_blank" rel="noopener noreferrer">
          <strong>{item.story.title}</strong>
          <span class="meta">{outletName(item.story.outlet)} · {ago(item.story.published)} · saved {ago(item.savedAt).toLowerCase()}</span>
        </a>
        <button class="rm" onclick={() => toggleSaved(item.story)} aria-label="Remove {item.story.title} from Saved"><Icon name="close" size={18} /></button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .empty :global(svg) { color: var(--label3); margin: 0 auto 8px; }
  .list { list-style: none; margin: 8px 0; padding: 0; }
  li { display: flex; gap: 8px; align-items: flex-start; border-top: 1px solid var(--sep); padding: 12px 0; }
  li a { flex: 1; display: grid; gap: 4px; }
  strong { font-size: 17px; font-weight: 600; line-height: 1.3; }
  .meta { font-size: 13px; color: var(--label3); }
  .rm { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; color: var(--label3); border-radius: 50%; flex: none; }
  .rm:hover { background: var(--bg2); color: var(--red); }
</style>
