# Design plan (frontend-design pass)

This plan works within `MASTER.md`. It changes look and usability only, not features **[Brief]**.

## Subject, audience, job

- **Subject:** a calm morning-and-evening news reader for one extended family in North Canterbury.
- **Audience:** mixed ages and confidence, mostly on iPhones, often reading over breakfast.
- **Job:** "tell me what matters today, nearby first, without making me anxious", then get out of the way so people tap through to the outlet.

## Tokens

**Colour (5 named values, plus their dark equivalents):**

| Name | Light | Dark | Role |
|---|---|---|---|
| Paper | `#ffffff` | `#000000` | page |
| Mist | `#f2f2f7` | `#1c1c1e` | grouped surfaces |
| Ink | `#111113` | `#f5f5f7` | headlines, body |
| Harbour blue | `#0064d2` | `#4ea1ff` (`#1868c4` filled) | links, selected state, filled buttons |
| Kawakawa green | `#18712f` | `#4cd479` | good news, "all clear" |

Alert amber and red stay reserved for official alerts.

**Type:**
- **New York** (Apple's serif, `ui-serif`; Georgia elsewhere) for every headline: page titles, section titles and story headlines. It gives the app its editorial, trustworthy voice.
- **SF Pro** for everything you operate: meta, chips, buttons, settings.
- Scale 34 / 22 / 19 / 17 / 15 / 14 / 13, with tabular figures for every number.

**Layout:** left-aligned throughout, as iOS is; nothing centred except empty states. Grouped surfaces instead of identical cards.

```
Phone — Today                         Desktop — Today
┌───────────────────────────┐        ┌──────┬─────────────────────────┬────────┐
│ The Good Wire   ☁ 17°  ⚙ │        │brand │ [alert banner]          │weather │
│ [alert banner if any]     │        │search│ Good morning            │roads   │
│ Good morning              │  ← serif masthead (the one bold move)    │good    │
│ Saturday 5 December       │        │Today │ Saturday 5 December     │news    │
│ Woodend  ·  Updated 9:45 ⟳│        │Local │ ┌ This morning ───────┐ │world   │
│ ┌ This morning ─────────┐ │        │NZ    │ │ 5 short items 2-col │ │        │
│ │ New Zealand            │ │        │…     │ └─────────────────────┘ │        │
│ │ Headline in serif      │ │        │      │ Top in NZ  │ Near you   │        │
│ │ RNZ                    │ │        │      │ lead+rows  │ rows       │        │
│ └────────────────────────┘ │        │      │ Your interests (tiles)  │        │
│ Top in New Zealand  See all│        └──────┴─────────────────────────┴────────┘
│ [lead image 16:9]         │
│ Serif headline            │
│ RNZ   1 h ago   +2 outlets│
│ Row headline        [img] │
└───────────────────────────┘
```

## Principles

1. **Spend boldness in one place: the morning masthead.** Today opens with a serif greeting that follows the clock ("Good morning", "Good afternoon", "Good evening"), with the date and town beneath. Everything else stays quiet.
2. **Serif for reading, sans for doing.** Headlines are serif and controls are sans. That split is the whole personality.
3. **Calm by construction.** No urgency colour, no motion that isn't a response to a tap, and green good news gets as much visual weight as hard news.
4. **Small text earns its place.** Meta goes to 14 px with tabular numbers. Nothing people need to read is under 13 px.

## Review against the brief and the generic defaults

Here's how the plan holds up against the five generic looks the frontend-design skill warns about.

| Generic default | In v1? | Decision |
|---|---|---|
| Cream background, serif display, terracotta accent | No | Pure white or black follows the iPhone light/dark setting **[Brief]**. The serif is Apple's own, and the accent is iOS-style blue. Kept. |
| Near-black with one acid accent | No | Dark mode is true black, as iOS uses. Kept. |
| Broadsheet hairlines, zero radius, dense columns | No | HIG radii and generous spacing. Kept. |
| SaaS card kit (identical cards and shadows) | Partly: shadows | Flat grouped surfaces; shadows only on floating layers. **Revised.** |
| ALL-CAPS eyebrow labels | **Yes, 8 places** | Sentence-case group labels at 15 px semibold. "MORNING DIGEST · 5 THINGS" becomes "This morning". Category labels become sentence case. **Revised.** |
| Numbered markers (1–5) | **Yes, digest** | The digest isn't a sequence, so the numbers go. Each item keeps its section label instead. **Revised.** |
| Middle-dot meta strings ("RNZ · 1 h ago") | Yes | Kept as spacing without dots in story meta. Dots stay only where iOS itself uses them (weather pill). **Revised.** |

**Against the brief:**
- Apple HIG: yes. System fonts, large titles, 44 px targets, grouped lists, the tab bar.
- Phone, tablet and desktop: yes, with no layout features changed.
- Light and dark: yes, and every pair was measured.
- Thumbnails with a tidy fallback: yes.
- "Keep numbers and small text highly readable": yes, with 14 px meta, tabular numbers and the contrast fixes.
- Features: unchanged. The greeting replaces the static word "Today" in the title only. The tab is still called Today.

## Changes to apply, every page

1. **Tokens** (`app.css`):
   - New colours, `--fill`, `--serif`, a spacing scale, and the meta size.
   - The `.large-title` and `.section-head` serif.
   - Group labels in sentence case: one shared `.group-label`.
   - `text-wrap: balance` on headlines.
2. **Story card:** serif headlines; 14 px meta without dots; badges at 13 px.
3. **Digest:** "This morning" header, no numbers, sentence-case labels.
4. **Today:** greeting masthead.
5. **Group labels:** replace the uppercase labels in Settings, Sources, Feeds, Local, Weather, the sheet and the right rail.
6. **Buttons:** filled buttons use `--fill` (fixes dark-mode contrast).
7. **Small text:** lean badges, paywall and outlet chips, weather rain chance and credits move to 13 px or more.
8. **Shadows:** keep only the tab bar, sheet and toast.
