<script lang="ts">
  // Simple line icons in the spirit of SF Symbols. Decorative unless a label is given.
  let { name, size = 22, label = '' }: { name: string; size?: number; label?: string } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"
  role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'}>
  {#if name === 'today'}<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5"/>
  {:else if name === 'local'}<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>
  {:else if name === 'browse'}<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>
  {:else if name === 'saved'}<path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7z"/>
  {:else if name === 'saved-fill'}<path d="M6.5 4h11v16.5L12 16.8l-5.5 3.7z" fill="currentColor"/>
  {:else if name === 'search'}<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>
  {:else if name === 'settings'}<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>
  {:else if name === 'refresh'}<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4.5V11h-6.5"/>
  {:else if name === 'chevron'}<path d="M9 5l7 7-7 7"/>
  {:else if name === 'chevron-down'}<path d="M5 9l7 7 7-7"/>
  {:else if name === 'back'}<path d="M15 5l-7 7 7 7"/>
  {:else if name === 'close'}<path d="M6 6l12 12M18 6L6 18"/>
  {:else if name === 'more'}<circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor" stroke="none"/>
  {:else if name === 'share'}<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M6 11v8.5h12V11"/>
  {:else if name === 'mute'}<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>
  {:else if name === 'external'}<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5.5H4.5V6H10"/>
  {:else if name === 'info'}<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>
  {:else if name === 'warning'}<path d="M12 3.8L2.8 19.5h18.4z"/><path d="M12 9.5v4.8M12 17v.2"/>
  {:else if name === 'road'}<path d="M8 3.5L5 20.5M16 3.5l3 17M12 5v2.5M12 10.5v3M12 16.5v3"/>
  {:else if name === 'quake'}<path d="M2.5 12h4l2-5 3 10 3-13 2.5 8h4.5"/>
  {:else if name === 'leaf'}<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>
  {:else if name === 'check'}<path d="M5 12.5l4.5 4.5L19 7.5"/>
  {:else if name === 'sun'}<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>
  {:else if name === 'moon'}<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>
  {:else if name === 'partly'}<path d="M8.5 5.5v1.3M3.8 10.3h1.3M5.2 7l.9.9M11.8 7l-.9.9"/><path d="M6.3 12.2a3.2 3.2 0 0 1 5.6-3"/><path d="M8 19.5h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1.4A2.8 2.8 0 0 0 8 19.5z"/>
  {:else if name === 'cloud'}<path d="M7 19h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 19z"/>
  {:else if name === 'fog'}<path d="M4 9.5h16M6 13.5h12M4 17.5h16"/>
  {:else if name === 'drizzle' || name === 'rain'}<path d="M7 15h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 15z"/><path d={name === 'rain' ? 'M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3' : 'M9 18v1M13 18v1M17 18v1'}/>
  {:else if name === 'snow'}<path d="M7 14h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M9 17.5v.1M12 19.5v.1M15 17.5v.1M12 16.5v.1"/>
  {:else if name === 'storm'}<path d="M7 14h10.5a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M12.5 15l-2 3.5h3l-2 3.5"/>
  {:else if name === 'run'}<circle cx="14.5" cy="4.5" r="1.8"/><path d="M13.5 8.5l-3 5 3.5 2.5-1 5M10.5 13.5l-4.5 1M13.5 8.5l-4 .8-2 3M13.5 8.5l2 3.5h3.5"/>
  {:else if name === 'walk'}<circle cx="12.5" cy="4.5" r="1.8"/><path d="M12 8.5l-1.5 6 2.5 2.5v4M10.5 14.5l-2.5 6.5M12 8.5l-3.5 2.5v3M12 8.5l2.5 3.5h2.5"/>
  {:else if name === 'bike'}<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l3.5-7h6L18 16M9.5 9l3 7H6M14 6h2.5l-1 3"/>
  {:else if name === 'garden'}<path d="M12 20.5v-8.5M12 12c0-3.8-2.8-6-7-6 0 3.8 2.8 6 7 6zM12 14.5c0-3 2.4-5 6-5 0 3-2.4 5-6 5zM6.5 20.5h11"/>
  {:else if name === 'wind'}<path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h7"/>
  {:else if name === 'paper'}<path d="M5 4.5h11.5v15H6.5A1.5 1.5 0 0 1 5 18z"/><path d="M16.5 8.5H19v9.5a1.5 1.5 0 0 1-3 0"/><path d="M8 8h5.5M8 11.5h5.5M8 15h3.5"/>
  {:else if name === 'bubble'}<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h0a2 2 0 0 1-2-2z"/>
  {:else if name === 'spark'}<path d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z"/><path d="M18.5 16.5v4M16.5 18.5h4"/>
  {:else if name === 'compass'}<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>
  {:else if name === 'globe'}<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>
  {:else if name === 'lock'}<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>
  {:else if name === 'hidden'}<path d="M3 12s3.3-6 9-6 9 6 9 6-3.3 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/><path d="M4.5 4.5l15 15"/>
  {/if}
</svg>
