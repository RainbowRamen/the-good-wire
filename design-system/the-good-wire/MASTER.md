# The Good Wire: design system (master)

The source of truth for how the app looks. Page-specific exceptions go in `pages/<page>.md`; if there is none, this file applies.

**How it was made.** It was generated with the ui-ux-pro-max skill on 5 December 2026, then checked against the brief (CLAUDE.md) and Apple's Human Interface Guidelines (HIG). Where they disagree, the brief and HIG win. Each decision is tagged:
- **[DB]** a verified match from the ui-ux-pro-max database
- **[Brief]** or **[HIG]** a requirement from the brief or Apple's guidelines
- **[Fallback]** general guidance, used when no database match fitted

The two `--design-system` searches did not fit and were not saved:
- "news reader app calm content-first" returned a red "breaking news" palette and a marketing hero layout.
- "calm reading app iOS minimal" returned a wellness lavender palette and spa fonts.

The system below combines the domain searches that did fit: style, product, colour and typography.

---

## 1. Character

**Calm, trustworthy, quietly editorial. Content first.**

- **Product type [DB: product "News/Media Platform"]:** Minimalism & Swiss Style plus flat design; secondary styles Dark Mode (OLED) and Accessible & Ethical. Palette focus: high contrast plus category colours.
- **Style [DB: style "minimalism-and-swiss-style"]:** clean, spacious, functional; clear type hierarchy; no decoration that doesn't carry meaning; subtle 200–250 ms state changes; sharp or no shadows.
- **Mode [impeccable: Operate/Read]:** people scan, choose and read. Familiar iPhone patterns earn their place. The brand lives in precise details, not ornament.
- **Not:** alarmist (no breaking-news red), not a marketing page (no hero carousels or calls to action), not gamified.

## 2. Colour

Semantic tokens live in `src/app/app.css`. Components use only tokens, never raw hex. Light and dark follow the device setting **[Brief]**.

The base is iOS system greys **[HIG]** with one blue tint, matching the "high contrast navy + blue" family **[DB: color "Government/Public Service"]**. That palette was chosen for trust and legibility; the iOS greys replace its slate greys so the app feels at home on an iPhone.

| Token | Light | Dark | Use | Measured contrast |
|---|---|---|---|---|
| `--bg` | `#ffffff` | `#000000` | page | |
| `--bg2` | `#f2f2f7` | `#1c1c1e` | grouped sections, cards | |
| `--bg3` | `#e9e9ee` | `#2c2c2e` | controls, tracks | |
| `--label` | `#111113` | `#f5f5f7` | headlines, body | 18.9 / 19.3 |
| `--label2` | `#5b5b61` | `#b4b4bb` | snippets, secondary | 6.7 / 10.2 on bg |
| `--label3` | **`#636369`** | `#9a9aa1` | meta: outlet, time | 5.4 / 6.1 on bg2 |
| `--tint` | `#0064d2` | `#4ea1ff` | links, selected | 5.6 / 7.9 on bg |
| `--fill` | `#0064d2` | **`#1868c4`** | filled buttons (white text) | 5.6 / 5.5 |
| `--green` | **`#18712f`** | `#4cd479` | good news, OK states | 5.4 / 7.5 on green-bg |
| `--orange`, `--red`, `--yellow-*` | as in app.css | as in app.css | **alert levels only** | ≥5.0 |
| `--lean-left/centre/right` | as in app.css | as in app.css | lean badges | ≥6.5 |

Changed from v1 (bold rows above):
- `--label3` light was `#6e6e74`: 4.54:1 on grey cards, too close to the 4.5 floor.
- `--green` light was `#1f8a3a`: 3.9:1 on its tint, below the floor.
- `--fill` is new. White text on the dark-mode tint measured only 2.67:1.

Rules:
- **Colour never carries meaning alone [DB: ux priority 1]:** lean badges have words, alert levels have words and an icon, paywall status has words.
- **Red is reserved** for red-level warnings and destructive actions. It is never used to make news feel urgent.
- **Category colour** (fallback thumbnails) is a soft hue per outlet at low saturation, with text that passes 4.5:1.

## 3. Typography

Typography uses **system fonts only [HIG] [Brief: privacy]**. Google Fonts would send every visit to Google and would need a looser security policy.

- **Database match [DB: typography]:** Newsreader for headings plus Roboto for body, for "news, editorial, journalism, trustworthy, readable".
- **Adapted to the platform:**
  - Headlines in Apple's serif, **New York** (`ui-serif`), falling back to Georgia. This keeps the editorial voice of the Newsreader match without downloading a font.
  - Interface text in **SF Pro** (`-apple-system`), falling back to Segoe UI or Roboto. That puts Roboto, the database's body font, in place on Android.

| Role | Size / line height | Weight | Font |
|---|---|---|---|
| Large title | 34 / 1.12 | 700 | serif |
| Section title | 22 / 1.2 | 700 | serif |
| Lead headline | 22 / 1.22 | 650 | serif |
| Story headline | 17 / 1.3 | 600 | sans |
| Body / snippet | 15–17 / 1.45 | 400 | sans |
| Meta (outlet · time) | **14 / 1.3** | 500 outlet, 400 time | sans, tabular numbers |
| Labels, chips | 15 | 500–600 | sans |
| Smallest allowed | **13** | | used only for captions and credits |

- **Numbers and small text stay highly readable [Brief]:** temperatures, times, counts and percentages use `font-variant-numeric: tabular-nums` (`.num`). Meta text moves from 12–13 px to 14 px, and nothing that people need to read goes below 13 px.
- **Text follows the device size [HIG]:** sizes are written `calc(Nrem / 17)` (N = px at the default size). On iPhone and iPad the root follows the system Text Size, including Larger Text.
- Body text is never under 15 px, and long text lines are capped at about 70 characters on wide screens.
- Headlines get `text-wrap: balance` to avoid one-word last lines; snippets get `text-wrap: pretty`.

## 4. Space, shape, depth

- **Spacing scale (4/8 rhythm) [DB: pro-rules]:** 4 · 8 · 12 · 16 · 20 · 24 · 32 · 48 (`--s1` … `--s8`).
- **Gutters:**
  - Phone: 16 px.
  - Tablet: 28 px.
  - Desktop: 32 px main column, with 20 px rails.
- **Vertical rhythm:**
  - Item to item: 12–16 px.
  - Section to section: 32 px.
  - Page top to title: 8 px.
- **Radius [HIG]:**
  - 10 px controls.
  - 14 px cards and images.
  - 20 px sheets.
  - Pills (999 px) for chips only.
- **Depth:** flat. Separation comes from grouped backgrounds (`--bg2`) and hairline separators, not shadows. Only floating layers get a soft shadow: the tab bar, sheet and toast. Dark mode has no shadows **[DB: style "sharp shadows if any"]**.
- **Content widths:**
  - Phone: up to 720 px.
  - Tablet: up to 1000 px.
  - Desktop: grid of 236 px sidebar, main column, 340 px rail.

## 5. Icons and imagery

- Each sidebar section has its own icon (newspaper, speech bubble, sparkle, compass, globe, leaf).
- Line icons on a 24 px grid with a 1.75 px stroke, at sizes 16, 20 and 24, one style per level **[DB: pro-rules]**. No emoji as icons.
- Icons next to visible text are hidden from screen readers. Icon-only buttons have an accessible name.
- Photos are loaded from the publisher with `referrerpolicy="no-referrer"` **[Brief]**. Space is reserved with a fixed aspect ratio so nothing jumps while loading (16:9 lead, 3:2 tile, 1:1 row thumbnail at 88 px).
- **Fallback thumbnail [Brief: tidy fallback]:** the outlet's soft hue with its name or initials. A photo-less lead uses a short 4:1 band, not an empty 16:9 block.
- **Calm mode:** no large images; leads become rows **[Brief]**.

## 6. Motion

- **Low motion (dial 2/10) [DB]:** state changes only, 150–250 ms, ease-out, opacity or colour. No scroll reveals, carousels or parallax. The database's GSAP scroll-reveal suggestion is **not used**: a calm news app shouldn't animate content in.
- Tap feedback within 100 ms: background tint or opacity change, never a layout shift.
- `prefers-reduced-motion` turns transitions off (already in app.css).

## 7. Interaction and accessibility (must-haves) [DB: ux priorities 1–2, 9] [HIG]

- Tap targets at least 44×44 px, with at least 8 px between targets.
- A visible focus ring on everything: 3 px tint outline.
- At most 5 bottom tabs on phone. Back always works, and every page has its own link (`#/section`).
- Text contrast at least 4.5:1, and at least 3:1 for icons and control boundaries in both themes. Measure, don't guess.
- Labels are always visible; placeholder text is never the only label.
- Alerts are never hidden by calm mode or filters **[Brief]**.
- Safe areas are respected for the top bar, tab bar, sheet and toast **[DB: pro-rules]**.

## 8. Components (summary)

| Component | Spec |
|---|---|
| Top bar | Brand or Back (left); weather pill and settings (right). Alert banner sits below, then the large title, then "Updated 10:17 am" with the refresh button |
| Alert banner | Level colour background with a full border (no one-sided bar), an icon, the level in words before the title ("Orange warning: …"), one-line detail, issuer and times, and "Official details". 44 px head. Red and orange get a full banner; others go in a quiet list |
| Lead story | 16:9 image, serif headline, snippet, meta line ending in "+N sources" and ••• |
| Story row | Serif headline (18/500), meta (14), 88 px square thumbnail on the right with ••• beneath it (44 px tap area). Without a photo, ••• ends the meta line. Never drawn over a photo. Lean badges and labels go in the meta line, never above the headline |
| Tile (desktop interests) | 3:2 image, topic label, headline |
| Section head | Serif title 22 with a "See all" link (44 px target) |
| Chips / segmented control | 36–40 px tall, pill; the selected one is filled with label colour |
| Digest | Grouped card headed "This morning/afternoon/evening"; no numbers; serif headline, then outlet and section name in the meta line. Its stories are not repeated elsewhere on Today or in the desktop column |
| Good news | Soft green surface, `--green` accent, headline in `--label` |
| Sheet | Native `<dialog>` with a 20 px radius, grabber, outlet list, then Save, Share and Mute actions |
| Tab bar (phone) | 5 tabs, 24 px icons, 11 px labels (HIG tab-bar size, the one documented exception to the 13 px floor), blur background, safe-area inset |
| Toast | One at a time; Undo button for 5 s after removing or muting. Shown inside the story sheet while it is open |

## 9. Anti-patterns (don't)

- Breaking-news red, countdown or "LIVE" urgency styling.
- Google Fonts or any third-party font or icon CDN.
- Carousels, auto-play, scroll-triggered reveals.
- Grey text on grey below 4.5:1; anything people need to read under 13 px.
- Emoji as icons; mixing filled and outline icons on the same level.
- Hover-only actions (the ••• menu and long-press must work on touch and keyboard).
- Raw hex values in components.

## 10. Pre-delivery checklist [DB: pro-rules, adapted for web]

- [ ] Every text pair measured at 4.5:1 or more in light and dark
- [ ] Focus visible on every control; tab order matches visual order
- [ ] Targets 44 px or more; no hover-only actions
- [ ] No sideways scroll at 390, 768, 1024 and 1440 px
- [ ] Reduced motion respected
- [ ] Images reserve space; photo-less fallbacks are tidy
- [ ] Numbers use tabular figures; meta text 14 px
- [ ] Alerts visible in calm mode

## 11. Changes from the impeccable critique (5 December 2026)

Two independent reviews (a design review and browser measurements) found 32 issues; all were fixed:
- Today shows each story once, and Good news comes straight after the digest on phone and tablet.
- Text follows the iPhone's Text Size setting.
- ••• has its own place; paywall notes are quiet text with a lock icon; "+N sources" explains itself.
- Plain words for family members: no `sources.yaml`, "Media Bias/Fact Check" spelled out, Feed health's technical details folded away.
- "Hide topics" with a visible hidden state, grouped; the last switch in each Settings group stays on.
- Undo for removing saved stories and muting; the Save confirmation shows inside the sheet.
- Desktop: settings-style pages capped at 680 px, snippets at 70 characters, no repeated rail blocks, no redundant Back.
- Accessibility: no heading skips, readable switched-off outlets, 44 px targets, search focus ring, level words on alerts.
- Browser surfaces themed: selection, caret, accent and scrollbar colours.
