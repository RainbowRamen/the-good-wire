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
  // Rows with a photo keep ••• under the photo; everything else ends the details line with it.
  const sideThumb = $derived(v === 'row' && !noImage && !!s.image);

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
    <h3><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></h3>
    {#if (v === 'lead' || showSnippet) && s.snippet}<p class="snippet">{s.snippet}</p>{/if}
    <div class="meta">
      <span class="outlet">{outletName(s.outlet)}</span>
      {#if showLean}<LeanBadge outlet={s.outlet} />{/if}
      <time class="num" datetime={new Date(s.published).toISOString()}>{ago(s.published)}</time>
      {#if showTopic && s.topic}<span>{TOPIC_LABEL[s.topic]}</span>{/if}
      {#if s.paywall === 'maybe'}<span class="pay"><Icon name="lock" size={14} />May need subscription</span>{/if}
      {#if others > 0}
        <button class="group" onclick={more} aria-label="Covered by {others} more source{others > 1 ? 's' : ''}. Show them">+{others} {others > 1 ? "sources" : "source"}</button>
      {/if}
      {#if !sideThumb}{@render dots()}{/if}
    </div>
  </div>
  {#if sideThumb}
    <div class="side">
      <a href={s.url} target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true"><Thumb src={s.image} outlet={s.outlet} /></a>
      {@render dots()}
    </div>
  {/if}
</article>

<!-- Its own place, never on top of the photo. -->
{#snippet dots()}
  <button class="dots" onclick={more} aria-label="More options for: {s.title}"><Icon name="more" size={20} /></button>
{/snippet}

<style>
  .story { position: relative; display: flex; gap: var(--s4); padding: var(--s4) 0; border-top: 1px solid var(--sep); }
  .story.lead, .story.tile { flex-direction: column; gap: var(--s3); border-top: 0; }
  .story.compact { padding: var(--s3) 0; }
  .body { flex: 1; min-width: 0; }
  /* Headlines in the serif; meta and controls in the system sans (design-plan.md). */
  h3 { font-family: var(--serif); margin: 0 0 var(--s2); font-size: calc(18rem / 17); line-height: 1.28; font-weight: 500; text-wrap: balance; }
  .lead h3 { font-size: calc(23rem / 17); line-height: 1.2; font-weight: 700; }
  .tile h3 { font-size: calc(17rem / 17); }
  .compact h3 { font-size: calc(16rem / 17); }
  h3 a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .snippet { margin: 0 0 var(--s2); color: var(--label2); font-size: calc(15rem / 17); line-height: 1.45; text-wrap: pretty; max-width: 70ch; }
  .meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s1) var(--s3); font-size: var(--meta); line-height: 1.3; color: var(--label3); }
  .outlet { color: var(--label2); font-weight: 500; }
  .pay { display: inline-flex; align-items: center; gap: 4px; }
  /* Small pill, but a 44 px tall tap area. */
  .group { position: relative; background: var(--bg2); border-radius: 999px; padding: 3px 10px; font-size: calc(13rem / 17); color: var(--label2); font-weight: 600; min-height: 28px; }
  .group::after { content: ''; position: absolute; inset: -8px -4px; }
  .group:hover { background: var(--bg3); }
  /* 28 px to look at, 44 px to tap. */
  .dots { position: relative; margin-left: auto; width: 32px; height: 28px; display: flex; align-items: center; justify-content: center; color: var(--label2); border-radius: 999px; }
  .side { display: flex; flex-direction: column; align-items: flex-end; gap: var(--s2); }
  .side .dots { margin-left: 0; margin-right: -4px; }
  .dots::after { content: ''; position: absolute; inset: -8px -6px; }
  .dots:hover { background: var(--bg2); color: var(--label); }
  .media { display: block; }
  /* Big screens: the lead stays a comfortable size instead of filling a wide column. */
  @media (min-width: 1100px) { .story.lead { max-width: 720px; } }
</style>
