<script lang="ts">
  // A sideways-scrolling row of hours: time, sky, temperature, chance of rain and wind.
  import { describe, localTime, type Hour } from '../lib/weather.ts';
  import Icon from './Icon.svelte';
  let { hours, label, nowFirst = false, compact = false }: { hours: Hour[]; label: string; nowFirst?: boolean; compact?: boolean } = $props();
  const r = Math.round;
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<ol class="hours" class:compact tabindex="0" aria-label={label}>
  {#each hours as h, i (h.time)}
    {@const hd = describe(h.code, h.isDay)}
    <li>
      <span class="hr">{nowFirst && i === 0 ? 'Now' : localTime(h.time)}</span>
      <Icon name={hd.icon} size={24} label={hd.text} />
      <span class="ht num">{r(h.temp)}°</span>
      <span class="hp num" class:none={h.rain < 10}>{h.rain >= 10 ? `${h.rain}%` : '–'}</span>
      <span class="hw num">{r(h.wind)}<span class="u">km/h</span></span>
    </li>
  {/each}
</ol>

<style>
  .hours { list-style: none; margin: 0; padding: 2px 0 var(--s2); display: flex; gap: var(--s2); overflow-x: auto; scrollbar-width: thin;
    -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 32px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 32px), transparent); }
  li { flex: none; width: 64px; display: flex; flex-direction: column; align-items: center; gap: var(--s1); padding: var(--s3) 0; background: var(--bg2); border-radius: 12px; }
  .compact li { background: var(--card); }
  li:last-child { margin-right: 32px; }
  .hr { font-size: calc(14rem / 17); color: var(--label2); font-weight: 600; }
  .ht { font-size: calc(17rem / 17); font-weight: 650; }
  .hp { font-size: calc(14rem / 17); color: var(--tint); font-weight: 600; }
  .hp.none { color: var(--label3); }
  .hw { font-size: calc(13rem / 17); color: var(--label2); }
  .u { font-size: calc(13rem / 17); margin-left: 1px; }
</style>
