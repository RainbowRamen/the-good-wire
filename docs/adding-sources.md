# Adding, removing or switching off a news source

Every source is listed in one file: **`sources.yaml`** in the project folder. Open it in any text editor, such as Notepad or VS Code. The top of the file explains every field.

The easiest way is to ask Claude Code, for example: *"Add the Kaikōura Star to sources.yaml"*. Claude will find the feed, check the outlet's terms and robots.txt, and fill in the details. The steps below are for doing it yourself.

## Switching a source off (or back on)

Find the outlet and change `enabled: true` to `enabled: false`. Use this if an outlet asks you to stop, or a feed keeps failing. Its stories disappear within the hour. Older stories age out over the following 30 days. Switching it back on is the reverse.

## Adding a source

1. **Find its feed.** Most news sites have an RSS feed. Try the site's address followed by `/feed`, `/rss` or `/rss.xml`, or look for an orange RSS icon. A working feed opens as a page of code that starts with `<rss` or `<feed`.
2. **Check it's allowed:**
   - Is it free to read? If every story is paid, don't add it.
   - Open `https://the-site/robots.txt`. If it says `Disallow:` with the feed's path under `User-agent: *`, don't add it.
   - Skim the site's terms. If they ban "aggregation", add it with `enabled: false` and email them first. [permission-emails.md](permission-emails.md) has a template.
3. **Copy an existing outlet** of the same kind and change the details. Spaces at the start of each line matter: line up with the outlet above. For example:

```yaml
  - id: kaikourastar              # short, lowercase, no spaces; never change it later
    name: Kaikōura Star
    homepage: https://www.example.co.nz
    region: nz                    # nz, au or world
    type: regional                # see the list at the top of the file
    paywall: free                 # free, rules, maybe or partial
    lean: unrated                 # left, centre, right or unrated
    lean_basis: "Not rated"
    lean_note: "Local community paper; not enough evidence to rate."
    enabled: true
    feeds:
      - { url: "https://www.example.co.nz/rss", section: local, regions: [canterbury, kaikoura] }
```

**Sections** decide where stories appear: `nz`, `local`, `opinion`, `interests`, `australia`, `world`, `reads` (World's "interesting reads") or `goodnews`.

For the **Interests** section, add a `topic`: `ai`, `tech`, `maker`, `space`, `science`, `health`, `games`, `indie` or `boardgames`.

For **local** news, add `regions` so stories reach the right people. Regions use lowercase names without macrons, for example `canterbury`, `waimakariri`, `christchurch`, `otago`. The app also spots place names in headlines, such as "Rangiora" or "Kaiapoi".

`cap: 10` limits how many stories are taken from a busy feed each hour.

4. **Check your change.** Run:

```powershell
npm.cmd run sources
```

It either says `sources.yaml OK` or lists exactly what's wrong in plain English. To test the new feed on its own without saving anything:

```powershell
node src/fetcher/run.ts --only=kaikourastar
```

5. **Publish:** ask Claude Code to commit and push the change. The next hourly fetch picks it up.

## Paywalled outlets

- `paywall: rules`: some stories are paid, and a rule in `paywall_rules` (near the top of the file) spots them, such as NZ Herald `/premium/` links. Paid stories are never shown.
- `paywall: maybe`: the feed doesn't say which stories are paid. Stories are labelled "May need subscription", ranked lower, and replaced by a free outlet's version when one covers the same story.
- `paywall: partial`: newsletters where some posts are paid. Short teaser posts are dropped.

## If a feed stops working

**Settings → Feed health** lists it under "Needs attention" with the error. Common fixes:
- **HTTP 404:** the outlet moved its feed. Find the new address and update `url`.
- **HTTP 403:** the site is blocking automated readers. Switch the outlet off.
- **"No new stories since…":** the outlet may have stopped publishing. Switch it off if it stays quiet.
