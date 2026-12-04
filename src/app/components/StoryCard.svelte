<script lang="ts">
  // One story (or a group of outlets covering the same story).
  // Tapping opens the original article; "+N" or ••• opens the coverage sheet.
  import type { StoryGroup } from '../../shared/group.ts';
  import { hideImage } from '../../shared/rank.ts';
  import { app, openSheet, outletName } from '../lib/state.svelte.ts';
  import { ago, TOPIC_LABEL } from '../lib/format.ts';
  import Thumb from './Thumb.svelte';
  import LeanBadge from './LeanBadge.svelte';
  import Icon from './Icon.svelte';

  let { group, variant = 'row', showLean = false, showTopic = false, showSnippet = false }:
    { group: StoryGroup; variant?: 'lead' | 'row' | 'tile' | 'compact'; showLean?: boolean; showTopic?: boolean; showSnippet?: boolean } = $props();

  const s = $derived(group.lead);
  const others = $derived(group.stories.length - 1);
  const noImage = $derived(hideImage(group, app.prefs));
  // Calm mode: no large images, so the lead card becomes a normal row.
  const v = $derived(variant === 'lead' && app.prefs.calm ? 'row' : variant);

  function more(e: Event) {
    e.preventDefault();
    openSheet(group.stories);
  }
</script>

<article class="story {v}" oncontextmenu={more}>
  {#if v === 'lead' || v === 'tile'}
    {#if !noImage}
      <a href={s.url} target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true" class="media">
        <Thumb src={s.image} outlet={s.outlet} size={v === 'lead' ? 'large' : 'tile'} />
      </a>
    {/if}
  {/if}
  <div class="body">
    {#if showLean}<div class="lean-row"><LeanBadge outlet={s.outlet} /></div>{/if}
    <h3><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></h3>
    {#if (v === 'lead' || showSnippet) && s.snippet}<p class="snippet">{s.snippet}</p>{/if}
    <div class="meta">
      <span class="outlet">{outletName(s.outlet)}</span>
      <span aria-hidden="true">·</span>
      <time datetime={new Date(s.published).toISOString()}>{ago(s.published)}</time>
      {#if showTopic && s.topic}<span aria-hidden="true">·</span><span>{TOPIC_LABEL[s.topic]}</span>{/if}
      {#if s.paywall === 'maybe'}<span class="pay">May need subscription</span>{/if}
      {#if others > 0}
        <button class="group" onclick={more} aria-label="{others} more outlet{others > 1 ? 's' : ''} covering this story">+{others} {others > 1 ? 'outlets' : 'outlet'}</button>
      {/if}
    </div>
  </div>
  {#if v === 'row' && !noImage && s.image}
    <a href={s.url} target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><Thumb src={s.image} outlet={s.outlet} /></a>
  {/if}
  <button class="dots" onclick={more} aria-label="More options for: {s.title}"><Icon name="more" size={20} /></button>
</article>

<style>
  .story { position: relative; display: flex; gap: 14px; padding: 14px 0; border-top: 1px solid var(--sep); }
  .story.lead, .story.tile { flex-direction: column; gap: 10px; border-top: 0; }
  .story.compact { padding: 10px 0; }
  .body { flex: 1; min-width: 0; padding-right: 26px; }
  .lead .body, .tile .body { padding-right: 30px; }
  h3 { margin: 0 0 6px; font-size: 17px; line-height: 1.3; font-weight: 600; letter-spacing: -0.005em; }
  .lead h3 { font-size: 22px; line-height: 1.22; font-weight: 700; }
  .tile h3 { font-size: 16px; }
  .compact h3 { font-size: 16px; font-weight: 550; }
  h3 a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .snippet { margin: 0 0 8px; color: var(--label2); font-size: 15px; line-height: 1.42; }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; font-size: 13px; color: var(--label3); }
  .outlet { color: var(--label2); font-weight: 600; }
  .pay { border: 1px dashed var(--label3); border-radius: 999px; padding: 1px 8px; font-size: 12px; color: var(--label2); }
  .group { background: var(--bg2); border-radius: 999px; padding: 3px 10px; font-size: 12px; color: var(--label2); font-weight: 600; min-height: 26px; }
  .group:hover { background: var(--bg3); }
  .lean-row { margin-bottom: 6px; }
  .dots { position: absolute; right: -8px; top: 8px; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; color: var(--label3); border-radius: 50%; }
  .lead .dots, .tile .dots { top: auto; bottom: 8px; }
  .dots:hover { background: var(--bg2); color: var(--label); }
  .media { display: block; }
</style>
