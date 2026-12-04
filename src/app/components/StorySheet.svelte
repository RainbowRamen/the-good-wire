<script lang="ts">
  // Everyone covering this story (free versions first), plus Save, Share and Mute.
  import { app, isSaved, toggleSaved, outletName, toast } from '../lib/state.svelte.ts';
  import { ago } from '../lib/format.ts';
  import { CATEGORY_LABELS } from '../../shared/classify.ts';
  import type { Category } from '../../shared/types.ts';
  import LeanBadge from './LeanBadge.svelte';
  import Icon from './Icon.svelte';

  const stories = $derived(app.sheet?.stories ?? []);
  const lead = $derived(stories[0]);
  let muting = $state(false);
  let dialog: HTMLDialogElement | undefined = $state();

  $effect(() => {
    if (app.sheet && dialog && !dialog.open) { muting = false; dialog.showModal(); }
  });
  // Moving to another page closes the sheet.
  let openedOn = '';
  $effect(() => {
    const r = app.route;
    if (app.sheet && !openedOn) openedOn = r;
    else if (!app.sheet) openedOn = '';
    else if (r !== openedOn) close();
  });
  function close() { dialog?.close(); }
  function onClose() { app.sheet = null; }

  async function share() {
    if (!lead) return;
    try {
      if (navigator.share) await navigator.share({ title: lead.title, url: lead.url });
      else { await navigator.clipboard.writeText(lead.url); toast('Link copied'); }
    } catch { /* cancelled */ }
  }
  function muteOutlet(id: string) {
    if (!app.prefs.mutedOutlets.includes(id)) app.prefs.mutedOutlets.push(id);
    toast(`${outletName(id)} muted. Undo in Settings.`);
    close();
  }
  function muteTopic(t: string) {
    if (!app.prefs.mutedTopics.includes(t)) app.prefs.mutedTopics.push(t);
    toast(`${CATEGORY_LABELS[t as Category] ?? t} muted. Undo in Settings.`);
    close();
  }
</script>

<dialog bind:this={dialog} onclose={onClose} onclick={(e) => { if (e.target === dialog) close(); }} aria-labelledby="sheet-title">
  {#if lead}
    <div class="sheet">
      <div class="grabber" aria-hidden="true"></div>
      <button class="x" onclick={close} aria-label="Close"><Icon name="close" size={20} /></button>
      <h2 id="sheet-title">{lead.title}</h2>
      <p class="sub">{stories.length > 1 ? `${stories.length} outlets covering this · free versions first` : outletName(lead.outlet)}</p>

      {#if !muting}
        <ul class="list">
          {#each stories as s (s.id)}
            <li>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                <span class="o"><strong>{outletName(s.outlet)}</strong><span class="t">{ago(s.published)}</span></span>
                <span class="r">
                  {#if s.paywall === 'maybe'}<span class="pay">May need subscription</span>{/if}
                  <Icon name="external" size={16} />
                </span>
              </a>
              <div class="lean"><LeanBadge outlet={s.outlet} /></div>
            </li>
          {/each}
        </ul>
        <div class="actions">
          <button onclick={() => toggleSaved(lead)}><Icon name={isSaved(lead.id) ? 'saved-fill' : 'saved'} />{isSaved(lead.id) ? 'Saved' : 'Save'}</button>
          <button onclick={share}><Icon name="share" />Share</button>
          <button onclick={() => (muting = true)}><Icon name="mute" />Mute…</button>
        </div>
      {:else}
        <p class="lbl">Hide stories like this</p>
        <ul class="list">
          {#each [...new Set(stories.map((s) => s.outlet))] as id (id)}
            <li><button class="row" onclick={() => muteOutlet(id)}>Mute outlet: <strong>{outletName(id)}</strong></button></li>
          {/each}
          {#each lead.categories as c (c)}
            <li><button class="row" onclick={() => muteTopic(c)}>Mute topic: <strong>{CATEGORY_LABELS[c] ?? c}</strong></button></li>
          {/each}
        </ul>
        <button class="back" onclick={() => (muting = false)}>Back</button>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  dialog { border: 0; padding: 0; background: transparent; max-width: 100vw; max-height: 100dvh; margin: 0; width: 100%; color: var(--label); }
  dialog::backdrop { background: rgba(0, 0, 0, 0.35); }
  dialog[open] { position: fixed; inset: auto 0 0 0; }
  .sheet { position: relative; background: var(--bg2); border-radius: 16px 16px 0 0; padding: 8px 16px calc(20px + var(--safe-bottom)); max-height: 85dvh; overflow-y: auto; }
  @media (min-width: 768px) {
    dialog[open] { inset: 0; margin: auto; width: 480px; height: fit-content; }
    .sheet { border-radius: 16px; padding-top: 16px; }
    .grabber { display: none; }
  }
  .grabber { width: 36px; height: 5px; border-radius: 3px; background: var(--label3); opacity: 0.5; margin: 0 auto 10px; }
  .x { position: absolute; right: 8px; top: 8px; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; color: var(--label2); }
  h2 { font-size: 18px; line-height: 1.3; margin: 4px 44px 2px 0; }
  .sub { margin: 0 0 10px; color: var(--label2); font-size: 14px; }
  .list { list-style: none; margin: 8px 0; padding: 0; background: var(--card); border-radius: 12px; }
  .list li { border-top: 1px solid var(--sep); padding: 0 14px; }
  .list li:first-child { border-top: 0; }
  .list a { display: flex; justify-content: space-between; align-items: center; gap: 10px; min-height: 52px; padding-top: 8px; }
  .o { display: grid; } .t { font-size: 13px; color: var(--label3); }
  .r { display: inline-flex; gap: 8px; align-items: center; color: var(--label3); }
  .pay { border: 1px dashed var(--label3); border-radius: 999px; padding: 1px 8px; font-size: 12px; color: var(--label2); }
  .lean { padding: 2px 0 10px; }
  .actions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; }
  .actions button { background: var(--card); border-radius: 12px; min-height: 64px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font-size: 14px; color: var(--tint); }
  .row { width: 100%; text-align: left; min-height: 48px; font-size: 16px; }
  .lbl { font-size: 13px; color: var(--label2); text-transform: uppercase; letter-spacing: 0.05em; margin: 14px 4px 4px; }
  .back { color: var(--tint); min-height: 44px; font-size: 16px; }
</style>
