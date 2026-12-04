<script lang="ts">
  // Saved for later: kept on this device until you remove them (not deleted after 30 days).
  import { app, outletName, toggleSaved } from '../lib/state.svelte.ts';
  import { ago } from '../lib/format.ts';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
</script>

<TopBar title="Saved" subtitle="Kept on this device until you remove them" showUpdated={false} />
{#if app.saved.length === 0}
  <div class="empty">
    <Icon name="saved" size={36} />
    <p>Nothing saved yet. Tap ••• on any story and choose Save.</p>
  </div>
{:else}
  <h2 class="visually-hidden">Saved stories</h2>
  <ul class="list">
    {#each app.saved as item (item.story.id)}
      <li>
        <a href={item.story.url} target="_blank" rel="noopener noreferrer">
          <strong>{item.story.title}</strong>
          <span class="meta"><span class="o">{outletName(item.story.outlet)}</span><time class="num">{ago(item.story.published)}</time><span>Saved {ago(item.savedAt).toLowerCase()}</span></span>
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
  strong { font-family: var(--serif); font-size: calc(18rem / 17); font-weight: 500; line-height: 1.28; text-wrap: balance; }
  li a:hover strong { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .meta { display: flex; flex-wrap: wrap; gap: var(--s1) var(--s3); font-size: var(--meta); color: var(--label3); }
  .o { color: var(--label2); font-weight: 500; }
  .rm { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; color: var(--label3); border-radius: 50%; flex: none; }
  .rm:hover { background: var(--bg2); color: var(--red); }
</style>
