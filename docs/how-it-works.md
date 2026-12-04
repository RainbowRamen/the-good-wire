# How The Good Wire works

```
 Every hour (GitHub)                     Every 15 minutes (Cloudflare)
 ───────────────────                     ─────────────────────────────
 Read ~100 news feeds                    Check MetService warnings,
 → drop paid stories                     civil defence (NEMA), state highway
 → keep headline, snippet, photo link    closures (NZTA) and earthquakes (GeoNet)
 → tag place names and topics                       │
 → score "good news" and "upsetting"                │
            │                                       ▼
            └──────────►  Cloudflare database (30 days of stories)
                                     │
                                     ▼
                         Cloudflare server  ◄──── the app on each phone/computer
                                                  · sorts stories for that person
                                                  · groups the same story from different outlets
                                                  · weather straight from Open-Meteo
                                                  · settings saved on the device
```

## The hourly fetch (`src/fetcher`)

Runs on GitHub at 17 minutes past each hour, and whenever someone taps refresh.

- Reads every feed switched on in `sources.yaml`. It visits at most one page at a time per website, waits at least a second between requests (longer if the site asks), and obeys robots.txt.
- Asks each site "anything new since last time?", so unchanged feeds cost almost nothing.
- **Paywalls:** drops NZ Herald Premium and ODT premium stories and all BusinessDesk stories. Labels The Press and The Post "May need subscription".
- Keeps only the headline, a snippet of up to 200 characters, the photo's web address (the photo itself is never copied), the outlet, the time and the link.
- Tags regions from place names ("Rangiora" → Waimakariri, Canterbury). Moves clearly overseas stories out of the NZ section.
- Scores each story for good news, upsetting content and celebrity, using word lists (`src/shared/classify.ts`). No AI.
- Saves everything in one go and deletes stories older than 30 days.
- If one feed fails, it's noted in Feed health and the rest carry on. The job reports failure only if more than half the feeds fail.

## Official alerts (`src/worker`, `src/shared/alerts.ts`)

Cloudflare checks the official feeds every 15 minutes, in three small jobs:
- **MetService** severe weather warnings and watches, matched to your town by the warning's map area.
- **NEMA** civil defence emergency alerts.
- **NZTA** state highway closures within 60 km, and **GeoNet** earthquakes felt strongly nearby.

Red and orange warnings and civil defence alerts appear as a banner at the top of every page. Calm mode never hides them. If a source can't be reached, the last known alerts stay up. This is not an official warning system: official alerts come by Emergency Mobile Alert.

## The app (`src/app`)

- Built with Svelte. Installable to the home screen, and follows the device's light or dark setting.
- **All personal sorting happens on the device:** your town, calm mode, the good-news slider, lean and region filters, muted topics and outlets, interests and saved stories. Nothing personal is sent anywhere.
- **Grouping:** stories from different outlets that share most of their key words within 36 hours become one item, with "+2 outlets". The lead is a free outlet with a photo where possible.
- **Ranking:** newer stories and those covered by more outlets come first. Good news gets a lift set by your slider. Celebrity stories are lowered. In calm mode, upsetting stories move down unless they are major (4+ outlets) or local.
- **Morning digest:** five items (2 NZ, 1 local, 1 world, 1 good news), open by default before noon.

## Privacy

- No accounts, no tracking, no analytics, no ads.
- Photos load directly from each outlet without telling it which page you were on.
- Every page tells search engines not to list it, and `robots.txt` blocks them.
- Besides the details every website receives (such as your internet address), the server sees only your region (to pick local stories) and what you type into search.
