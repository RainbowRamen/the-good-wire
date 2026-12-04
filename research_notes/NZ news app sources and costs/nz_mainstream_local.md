# NZ mainstream and local/community news: RSS feeds, terms, paywalls (verified 5 Dec 2026)

Method: feeds were fetched live with curl on 5 Dec 2026 (NZDT) using a generic browser-style user agent. "VERIFIED" = HTTP 200 with valid XML and live items dated 4–5 Dec 2026. "UNVERIFIED" = not confirmed by a live fetch. robots.txt files were downloaded and read for the `User-agent: *` group. Terms were read from the outlets' own pages where reachable. No article bodies were fetched.

Fields in the summary table: items = number of items in the feed at fetch time; img = whether items carry an image (media:content / enclosure / img in content); snippet = whether there is a short description/summary.

## Summary table (one row per outlet)

| Outlet | Working feed URL(s) (live status) | Items / img / snippet | Section feeds | robots.txt (generic bots) | Terms on RSS / reuse | Paywall and detection | Risks |
|---|---|---|---|---|---|---|---|
| RNZ (incl. Pacific, Te Ao Māori) | VERIFIED 200: `https://www.rnz.co.nz/rss/national.xml`, `/rss/news.xml`, `/rss/pacific.xml`, `/rss/te-manu-korihi.xml`, `/rss/political.xml`, `/rss/business.xml`, `/rss/country.xml`, `/rss/sport.xml`, `/rss/world.xml`, `/rss/regional.xml`, `/rss/health.xml`, `/rss/in-depth.xml`, `/rss/on-the-inside.xml`, `/rss/media-technology.xml` | national 44 items; NO images; short CDATA description; ttl 60 | Index at rnz.co.nz/rss also lists business, chinese, community, country, education, health, in-depth, indonz, ldr, national, on-the-inside, pacific, political, politics_election-2026, recipes, regional, sport, te-manu-korihi, weather, world | `Crawl-delay: 7`, `Allow: /`, only /admin/ blocked; AI bots named separately | "The RSS Feeds must not be used to aggregate content on other websites"; feeds are for personal use; no crawling/scraping; linking allowed | Free, no paywall | Terms explicitly forbid aggregation on other websites. A private, family-only, non-public app is closest to "personal use", but a public site would breach the clause. Ask RNZ for permission or keep the app private. `ldr.xml` and `canterbury.xml` returned 0–1 items (stale/empty). No thumbnails: needs fallback. |
| 1News (TVNZ) | VERIFIED 200: `https://www.1news.co.nz/arc/outboundfeeds/rss/?outputType=xml` | 100 items; images yes (img in content:encoded); description yes; content:encoded holds FULL article text | Section feeds tested (`/section/nz/`) returned 404; `/rss` 404. Only the all-news feed found | `User-agent: *` Allow all; CCBot and GPTBot blocked | TVNZ house rules: sites "only for personal use, and no commercial use"; must not "copy it… post it elsewhere"; no automated tools/bots/scrapers (cl. 17(d)). No RSS clause found | Free | Feed includes full article bodies: the app must discard content:encoded and keep only description + first image. Terms ban bots/scrapers generally (reading a published RSS feed is a grey area). No section split: categorise by URL or keyword. |
| Stuff (stuff.co.nz) | VERIFIED 200 (Atom): `https://www.stuff.co.nz/rss`; `https://www.stuff.co.nz/rss?section=/nz-news`; `https://www.stuff.co.nz/rss?section=/world-news` | home 69 entries; image every entry (media:content 1240x700); summary yes | Pattern `rss?section=/<section>`; `/canterbury` and `/technology` 404. Old `/national/rss`, `/nz-news/rss` return 410 Gone | Generic group blocks only a few paths (`/essentialmums/`, `/*?*utm_source=` etc.); feeds not blocked | Terms page not readable (client-rendered); UNVERIFIED | Stuff.co.nz itself free | Old feed URLs are gone (410). Terms unconfirmed. |
| The Post (Wellington) | VERIFIED 200 (Atom): `https://www.thepost.co.nz/rss` | 86 entries; image every entry; summary yes | `rss?section=/...` pattern likely as Stuff | Same as Stuff | UNVERIFIED (Stuff/Masthead) | Subscription site since Apr 2023 (mix of free and subscriber stories) | NO paywall marker found in the feed (no category, no "premium" flag; the one "premium" hit was in a story text). Can't tell free from locked items from the feed alone. |
| The Press (Christchurch) | VERIFIED 200: `https://www.thepress.co.nz/rss`; `https://www.thepress.co.nz/rss?section=/nz-news` (37); `https://www.thepress.co.nz/rss?section=/opinion` (17) | 48 entries; image every entry; summary yes | nz-news, opinion work; `?section=/canterbury` returned HTTP 500 | Same as Stuff | UNVERIFIED | Subscription site since Apr 2023 | Same problem as The Post: no paywall marker in feed. Main Canterbury daily, so worth including with a "may be paywalled" label, or a check that a free version exists (as the brief requires). |
| NZ Herald (NZME, incl. Premium) | VERIFIED 200: `https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml` (top stories); `.../rss/section/nz/?outputType=xml`; `.../section/business/`; `.../section/world/`; `.../section/technology/`; `.../section/opinion/` (only 2 items) | 10 items per feed; 4 image sizes per item (300x300 to 1280x720); short description | `section/<slug>`; `the-country` and `nz/canterbury` returned 0 items | `User-agent: *` disallows `*/premium/*` (premium article pages) plus account pages; feeds allowed | Old Herald help page: "We encourage the use of NZ Herald RSS feeds as part of a website or weblog"; attribution "news from nzherald.co.nz"; no Herald/APN logos; "We reserve the right to prevent the distribution" (page dated 2006; current NZME terms not read) | Mixed: free + Premium items in the same feeds | EASY DETECTION: premium links contain `/premium/` in the URL (curated 6/10, nz 3/10, business 8/10 were premium). Curated feed also contained a `businessdesk.co.nz` link (hard paywall), so treat that domain as paywalled. Feeds only hold 10 items, so poll often enough. |
| Newstalk ZB (NZME) | VERIFIED 200: `https://www.newstalkzb.co.nz/news/rss` (50 items); `https://www.newstalkzb.co.nz/rss` redirects to `/rssfeed` (30 items) | image per item; description yes | `/news/canterbury/rss` and `/news/opinion/rss` 404 | Large list of named bad bots blocked; Bing/Slurp allowed; no blanket block for `*` seen (file is 896 lines, read in part) | NZME terms not read (UNVERIFIED) | Free (no `/premium/` URLs seen) | No regional/opinion split. |
| Otago Daily Times (Allied Media), now also home of Star News/North Canterbury News content | VERIFIED 200: `https://www.odt.co.nz/sitemaps/odt/rss` (the only feed, linked from the homepage as "ACE Times - news") | 100 items; enclosure (900px) + media:content (384px); description yes; `<category>` (Dunedin, Christchurch, Canterbury, The Star, Opinion, etc.) | No section feeds found (`/rss`, `/rss.xml`, `/news/rss.xml` all 404). Filter by `<category>` or URL path (`/canterbury/christchurch/`, `/canterbury/north-canterbury/`, `/canterbury/selwyn/`) | `User-agent: *` `Allow: /`; AI bots blocked | Allied Media Platform Terms: no RSS clause; bans "automated means (including scraping…)" and to "systematically access, extract, copy, compile, aggregate"; no commercial use; "Subscriber-only Content" needs a subscription | Mixed. EASY DETECTION: every item has `<atex:premiumType>FREE</atex:premiumType>` or `PREMIUM` (45 FREE / 55 PREMIUM on 5 Dec) | Terms' anti-aggregation clause is a risk. More than half of items are premium. One feed for everything (100 items) means Canterbury stories must be filtered by category. |
| Newsroom | VERIFIED 200: `https://newsroom.co.nz/feed/` (15 items); `https://newsroom.co.nz/category/opinion/feed/` (15) | images yes in main feed (none in opinion feed); description yes | WordPress pattern `/category/<slug>/feed/` works | `User-agent: *` `Allow: /`; AI bots blocked | Terms page returned HTTP 429 to WebFetch: UNVERIFIED | Free (donation model); Newsroom Pro is a separate paid product (not checked) | Terms unread. |
| The Spinoff | VERIFIED 200 (Atom): `https://thespinoff.co.nz/api/rss` (20 entries). `/feed`, `/rss`, `/feed.xml` all 404 | no image tag; `<content type="html">` holds FULL article HTML | No section feeds found | `User-agent: *` `Allow: /` | Copyright policy: personal, non-commercial use; links OK; bans bots/crawlers/scrapers/"AI agent" and to "systematically retrieve, index, harvest, aggregate or reproduce Website content, including articles, headlines"; bans building a "content aggregation service" | Free (membership model) | HIGHEST TERMS RISK: explicit ban on aggregating headlines. Recommend excluding or asking permission. Feed holds full text: if used, keep only the first sentence. |
| Interest.co.nz | VERIFIED 200: `https://www.interest.co.nz/rss` (20 items). `/rss.xml` returns 410 Gone | no images; description yes | Not checked | Drupal-standard robots; feeds not blocked | Not read: UNVERIFIED | Mostly free (some member features); no marker seen | No thumbnails. |
| Crux (Queenstown) | NONE FOUND: `/feed`, `/rss`, `/feed.xml`, `/crux-news/feed` all 404; homepage has no feed link | – | – | Only /dev/, /admin/, /Security/, /search/ blocked | Not read | Free | No feed. Leave out or link the homepage. |
| NZ Doctor | Feed exists: `https://www.nzdoctor.co.nz/rss.xml` (200, 10 items, no images; includes classified job ads) | 10 / no / yes | – | `User-agent: *` → `Crawl-delay: 10`, `Disallow: /` ("Block all other bots"): generic bots blocked from the whole site, including the feed | Not read | Mostly subscriber/registered content (not verified) | robots.txt blocks generic bots. Recommend EXCLUDE unless permission is given. |
| Farmers Weekly | VERIFIED 200: `https://www.farmersweekly.co.nz/feed/` (10 items) | images yes; description yes | WordPress `/category/<slug>/feed/` likely (not tested) | `User-agent: *`: `Crawl-delay: 5`, only /wp-admin/ blocked; AI bots blocked | Not read | Free (not verified) | Respect crawl-delay. |
| Rural News Group (Rural News, Dairy News) | VERIFIED 200: `https://feeds.feedburner.com/RuralNews` (50 items, latest 4 Dec), `https://feeds.feedburner.com/rnlatest`, `https://feeds.feedburner.com/DairyNewsNZ` (latest 26 Nov). Site-native `/feed/rss/` returns 0 items | 50 items | Official list at ruralnewsgroup.co.nz/web-details/other/our-rss-feeds (rnagribusiness, rnanimalhealth, rnmanagement, dn* etc.) | Only Joomla system folders blocked | Not read | Free | FeedBurner is an old Google service that could shut down. |
| Northern Outlook (Waimakariri/Rangiora) | NONE. `northernoutlook.co.nz` now redirects to thepress.co.nz | – | – | – | – | – | Closed: Stuff/Masthead announced in July 2025 it would close Northern Outlook among 9 community titles. Use The Press + ODT Canterbury + council news instead. |
| North Canterbury News | No own feed. `ncnews.co.nz` redirects to `https://www.odt.co.nz/canterbury/north-canterbury` | via ODT feed | Filter ODT feed by URL `/canterbury/north-canterbury/` | ODT | Allied Media terms | ODT premiumType marker | Depends on the single ODT feed (100 items, all regions); North Canterbury items may be rare. |
| Star News / Christchurch Star (Allied Press "Star Media") | No own feed. `starnews.co.nz` redirects to `odt.co.nz/canterbury/christchurch`; `thestar.co.nz/rss` redirects to `odt.co.nz/news/the-star` (Dunedin Star) | via ODT feed (12 "Christchurch" items on 5 Dec) | ODT categories "Christchurch", "Canterbury", URL `/canterbury/selwyn/` | ODT | Allied Media | ODT marker | As above. |
| Kaikōura Star | UNCLEAR. `kaikourastar.co.nz/feed` returns HTML, not a feed; homepage is branded "Greymouth Star" and advertises `https://www.greystar.co.nz/feed/` (VERIFIED 200, 10 items, West Coast news, no images) | – | – | – | Not read | – | No working Kaikōura-specific feed found. |
| Allied Media (corporate) | `alliedmedia.co.nz/feed` returns the homepage (no feed) | – | – | – | Platform terms (see ODT) | – | – |
| Hurunui / Waimakariri councils (substitute local source) | No RSS link found on waimakariri.govt.nz or hurunui.govt.nz (`hurunui.govt.nz/rss` 404). Waimakariri news list at `https://www.waimakariri.govt.nz/council/news-and-information` (live, Dec 2026 items) | – | – | Not checked | Not read | Free | Would need page scraping (check terms/robots first), or leave out. |
| Waatea News (Māori, extra find) | VERIFIED 200: `https://waateanews.com/feed/` (10 items, images) | | | Only WordPress query strings blocked | Not read | Free | Te Ao Māori News (teaonews.co.nz) `/feed` and `/rss` returned 404. |

## Which outlets publish working public RSS feeds in Dec 2026, and what are the exact URLs?

### Takeaway
Working feeds were confirmed by live fetch for RNZ, 1News, Stuff, The Post, The Press, NZ Herald, Newstalk ZB, ODT, Newsroom, The Spinoff (unusual URL `/api/rss`), Interest.co.nz, NZ Doctor, Farmers Weekly and Rural News (via FeedBurner). No feed was found for Crux, Te Ao Māori News or any surviving North Canterbury community paper. Several old URLs are dead (Stuff `/national/rss` 410, interest `/rss.xml` 410).

### Cited Findings
- RNZ publishes many feeds, listed on its RSS index page (business, country, health, in-depth, ldr, national, pacific, political, regional, sport, te-manu-korihi, weather, world, etc.); national.xml returned 44 items with text-only descriptions and `ttl 60`. No image elements in any RNZ feed tested — [RNZ RSS index](https://www.rnz.co.nz/rss); live fetch of [national.xml](https://www.rnz.co.nz/rss/national.xml) 5 Dec 2026
- 1News: the Arc outbound feed returned 100 items with images and full `content:encoded` article text; `/rss` and the `section/nz` variant returned 404 — live fetch of [1News feed](https://www.1news.co.nz/arc/outboundfeeds/rss/?outputType=xml)
- Stuff, The Post and The Press use Atom feeds at `/rss`, with `?section=/<name>` variants (nz-news, world-news, opinion worked; canterbury 404 on Stuff, 500 on The Press); every entry had a 1240x700 media:content image and a summary — live fetches of [Stuff](https://www.stuff.co.nz/rss), [The Post](https://www.thepost.co.nz/rss), [The Press](https://www.thepress.co.nz/rss), [Press opinion](https://www.thepress.co.nz/rss?section=/opinion)
- Old Stuff section feeds `/national/rss` and `/nz-news/rss` return HTTP 410 Gone — live fetch of [stuff.co.nz/national/rss](https://www.stuff.co.nz/national/rss)
- NZ Herald Arc feeds: curated/78 (top), section/nz, business, world, technology, opinion all 200 with 10 items each and four image sizes; section/the-country and section/nz/canterbury returned 0 items — live fetch of [Herald top stories](https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml)
- Newstalk ZB: `/news/rss` 50 items and `/rss` → `/rssfeed` 30 items, with images — live fetch of [ZB news feed](https://www.newstalkzb.co.nz/news/rss)
- ODT has one site feed `https://www.odt.co.nz/sitemaps/odt/rss` (linked from its homepage), 100 items with enclosure images and categories; guessed section feeds 404 — live fetch of [ODT feed](https://www.odt.co.nz/sitemaps/odt/rss)
- The Spinoff feed is at `/api/rss` (Atom, 20 entries, full HTML content); `/feed` 404 — live fetch of [Spinoff feed](https://thespinoff.co.nz/api/rss)
- Newsroom WordPress feeds: `/feed/` and `/category/opinion/feed/` — live fetch of [Newsroom feed](https://newsroom.co.nz/feed/)
- Interest.co.nz `/rss` works (20 items, no images); `/rss.xml` 410 — live fetch of [interest.co.nz/rss](https://www.interest.co.nz/rss)
- Rural News Group lists FeedBurner feeds (RuralNews, rnlatest, DairyNewsNZ etc.); these returned 50 items, latest 4 Dec 2026 — [Rural News RSS page](https://www.ruralnewsgroup.co.nz/web-details/other/our-rss-feeds); live fetch of [feeds.feedburner.com/RuralNews](https://feeds.feedburner.com/RuralNews)
- Farmers Weekly `/feed/` 200, 10 items with images — live fetch of [Farmers Weekly feed](https://www.farmersweekly.co.nz/feed/)
- NZ Doctor `/rss.xml` 200, 10 items (includes classified job ads) — live fetch of [NZ Doctor feed](https://www.nzdoctor.co.nz/rss.xml)
- Crux: no feed at /feed, /rss, /feed.xml, /crux-news/feed and no feed link on homepage — live fetch of [crux.org.nz](https://crux.org.nz/)
- Waatea News feed works (10 items, images) — live fetch of [waateanews.com/feed](https://waateanews.com/feed/)

### Inferences
- Feeds with no images (RNZ, Interest, NZ Doctor, Spinoff, Greymouth Star) need the "tidy fallback" thumbnail from the brief. Fetching og:image from article pages would mean loading article pages, which RNZ's no-crawl terms discourage, so a plain fallback is safer.
- Herald feeds hold only 10 items, so a 1–2 hour fetch cycle may miss stories on busy days. Several section feeds would help.
- 1News and The Spinoff put full article text in the feed. The app must keep only a short snippet (description or first sentence) to stay within "headline + short snippet".

### Gaps
- Stuff/Post/Press regional (Canterbury) section feed slugs: `canterbury` failed; the right slug was not found.
- 1News section feeds: none found besides the all-news feed.
- Whether Newsroom, Farmers Weekly or Interest have more category feeds (WordPress pattern likely, not all tested).

## What do each outlet's terms of use say about RSS, personal/non-commercial use, and linking/aggregation?

### Takeaway
Terms range from encouraging (NZ Herald, old help page) to explicitly forbidding aggregation (RNZ for RSS; The Spinoff and Allied Media/ODT for systematic aggregation; TVNZ bans bots and reposting). A private family app that shows headline + snippet + link is low-impact, but strictly it is closest to "personal use" only if it is not public. Making the app private (no public URL, or password-free but unlisted and not indexed) lowers the risk; asking RNZ, Spinoff and Allied Media for permission is the cleanest route.

### Cited Findings
- RNZ: "The RSS Feeds must not be used to aggregate content on other websites" and they are for individual personal use; content "may not be crawled, scraped, data mined"; "You may link to any pages within the websites" — [RNZ Terms of Use](https://www.rnz.co.nz/about/legal)
- NZ Herald: "We encourage the use of NZ Herald RSS feeds as part of a website or weblog"; attribution "news from nzherald.co.nz"; no Herald/APN logos; "We reserve the right to prevent the distribution of NZ Herald content" (page dated 7 Dec 2006) — [NZ Herald RSS use page](https://nzherald.co.nz/nz/use-of-nz-herald-rss-feeds-on-your-site-or-weblog/4GEO4V33K7DKKRSLZQLUNACKF4)
- TVNZ/1News: sites "only for personal use, and no commercial use of any kind"; must not copy, download or "post it elsewhere"; must not "use any automated tools, bots, scrapers"; no RSS clause — [TVNZ House Rules](https://corporate.tvnz.co.nz/house-rules)
- The Spinoff: may "read, share links to and refer to" content; bans tools including "bot, crawler, scraper… AI agent"; bans to "Systematically retrieve, index, harvest, aggregate or reproduce Website content, including articles, headlines" and building a "content aggregation service" — [Spinoff copyright policy](https://thespinoff.co.nz/copyright-policy)
- Allied Media (ODT and Star titles): bans "automated means (including scraping, data mining or extraction tools)" and to "systematically access, extract, copy, compile, aggregate"; no commercial use; links to third-party sites mentioned; no RSS clause — [Allied Media Platform Terms](https://alliedmedia.co.nz/platform-terms-of-use/)

### Inferences
- The fact that these outlets publish public RSS feeds suggests reading them with a feed reader is expected; the risk is showing them on a public website. A private family app is closest to "personal use".
- Using logos as outlet badges is not allowed by NZ Herald and TVNZ without permission: show outlet names as text.

### Gaps
- Stuff/Masthead (Stuff, The Post, The Press), NZME general website terms (Herald, ZB), Newsroom (429 error), Interest.co.nz, Farmers Weekly, Rural News, NZ Doctor terms were not read.
- Whether outlets will grant permission for a small non-commercial family app: needs emails.

## Which outlets are paywalled or mix premium items into feeds, and how can premium items be identified from feed data alone?

### Takeaway
NZ Herald and ODT mix premium items into their feeds but mark them reliably (Herald: `/premium/` in the link URL; ODT: `<atex:premiumType>PREMIUM</atex:premiumType>`). The Post and The Press (subscription sites since 2023) give no marker in their feeds. BusinessDesk links appear in Herald feeds and are hard-paywalled. RNZ, 1News, Stuff.co.nz, Newstalk ZB, Newsroom, Spinoff are free.

### Cited Findings
- Herald premium links contain `/premium/`, e.g. `.../inside-labours-search-for-a-new-leader/premium/KREK3CI3YVAPPKOMHHABWYLWGY/`; counts on 5 Dec: curated 6/10, nz 3/10, business 8/10; curated feed also contained a businessdesk.co.nz link — live fetch of [Herald curated feed](https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml)
- Herald robots.txt `User-agent: *` disallows `*/premium/*` — [nzherald robots.txt](https://www.nzherald.co.nz/robots.txt)
- ODT feed: each item has `<atex:premiumType>`; 45 FREE and 55 PREMIUM out of 100 on 5 Dec 2026 — live fetch of [ODT feed](https://www.odt.co.nz/sitemaps/odt/rss)
- Stuff launched subscription sites for The Press, Waikato Times and The Post in April 2023 while keeping stuff.co.nz free — [RNZ Mediawatch](https://www.rnz.co.nz/news/mediawatch/549062/stuff-takes-paywall-plunge); [The Spinoff](https://thespinoff.co.nz/media/29-04-2023/inside-stuffs-bold-unconventional-new-paywall-plan)
- No `category`, premium flag or paywall field was present in The Post/The Press Atom feeds (searched for "premium", "paywall", "subscriber", `<category>`) — live fetch of [The Press feed](https://www.thepress.co.nz/rss) and [The Post feed](https://www.thepost.co.nz/rss)
- Allied Media terms: "To access Subscriber-only Content, you must hold a Subscription" — [Allied Media Platform Terms](https://alliedmedia.co.nz/platform-terms-of-use/)

### Inferences
- Rules for the app config: Herald → paywalled if link contains `/premium/`; ODT → paywalled if premiumType = PREMIUM; domain businessdesk.co.nz → always paywalled; The Post/The Press → mark "may be paywalled" (status unknown per item) and prefer a free outlet's version when the same story is grouped.
- Since the brief says "hide it if no free version exists", The Press/Post items could be ranked below free sources by default.

### Gaps
- No feed-level way found to tell free vs subscriber stories at The Post/The Press. The current free-article rules on those sites were not confirmed.
- NZ Doctor and Interest.co.nz paywall status not verified.

## Which North Canterbury / Waimakariri / Christchurch community papers have feeds?

### Takeaway
None have their own feed. Northern Outlook is closed (its domain redirects to The Press). North Canterbury News and the Christchurch Star (Star News) now live inside odt.co.nz under /canterbury/, so their stories come through the single ODT feed and can be filtered by URL or category. The Kaikōura Star domain shows Greymouth Star branding and has no Kaikōura feed.

### Cited Findings
- Stuff/Masthead announced in July 2025 it would close nine community titles including Northern Outlook, citing a 46% rise in production cost since 2022 — [GXPress](https://www.gxpress.net/article/8699/community-print-gets-the-chop-as-stuff-prioritises-digital); [The Spinoff](https://thespinoff.co.nz/media/01-08-2025/once-newspapers-ruled-aucklands-suburbs-now-theyre-almost-all-gone)
- `northernoutlook.co.nz` redirects to `https://www.thepress.co.nz/` — live fetch 5 Dec 2026
- `ncnews.co.nz` (North Canterbury News) redirects to `https://www.odt.co.nz/canterbury/north-canterbury`; `starnews.co.nz` redirects to `https://www.odt.co.nz/canterbury/christchurch` — live fetch 5 Dec 2026
- ODT feed on 5 Dec contained Canterbury items such as `/canterbury/selwyn/rubbish-collection-overhaul-edges-closer-…` and 12 items in category "Christchurch" — live fetch of [ODT feed](https://www.odt.co.nz/sitemaps/odt/rss)
- `kaikourastar.co.nz` homepage is titled "Greymouth Star" and links `https://www.greystar.co.nz/feed/` (West Coast stories) — live fetch 5 Dec 2026
- Waimakariri District Council posts news at `/council/news-and-information` (items dated Dec 2026, e.g. Rangiora Blake St car parks); no RSS link found; Hurunui `/rss` 404 — live fetch of [Waimakariri news](https://www.waimakariri.govt.nz/council/news-and-information)
- RNZ `regional.xml` carries regional stories including Canterbury/Selwyn items (16 items) — live fetch of [RNZ regional](https://www.rnz.co.nz/rss/regional.xml)

### Inferences
- Best local coverage for Woodend: ODT feed filtered to `/canterbury/north-canterbury/`, `/canterbury/christchurch/`, `/canterbury/selwyn/`; RNZ regional feed filtered by place names (Woodend, Rangiora, Kaiapoi, Waimakariri, Hurunui, Christchurch, Canterbury); The Press feed.
- Council news would need a page scrape (not RSS); check the council's terms first, or leave it out.

### Gaps
- Whether any independent North Canterbury/Hurunui publication (e.g. a local community newsletter) exists with a feed: none found.
- Whether Kaikōura Star still publishes Kaikōura-specific content online: unclear.

## Any outlets that block bots or have explicitly ended RSS?

### Takeaway
Only NZ Doctor blocks all generic bots in robots.txt (`User-agent: *` `Disallow: /`). Most others allow generic bots but block AI crawlers (GPTBot, ClaudeBot, CCBot). Crawl-delays: RNZ 7 s, NZ Doctor 10 s, Farmers Weekly 5 s. Ended/moved feeds: Stuff old section feeds (410), interest.co.nz `/rss.xml` (410), Newstalk ZB `/rss` (moved to `/rssfeed`).

### Cited Findings
- NZ Doctor robots.txt: "# Block all other bots / User-agent: * / Crawl-delay: 10 / Disallow: /" — [nzdoctor robots.txt](https://www.nzdoctor.co.nz/robots.txt)
- RNZ robots.txt: `User-agent: *` `Crawl-delay: 7`, `Allow: /` — [RNZ robots.txt](https://www.rnz.co.nz/robots.txt)
- 1News robots.txt allows all generic agents but blocks CCBot and GPTBot — [1News robots.txt](https://www.1news.co.nz/robots.txt)
- Farmers Weekly `Crawl-delay: 5`; ODT, Newsroom, Spinoff, Farmers Weekly, Post/Press/Stuff name ClaudeBot/GPTBot for blocking — robots.txt files of [ODT](https://www.odt.co.nz/robots.txt), [Newsroom](https://newsroom.co.nz/robots.txt), [Farmers Weekly](https://www.farmersweekly.co.nz/robots.txt)
- Stuff `/national/rss` → 410; interest.co.nz `/rss.xml` → 410 — live fetches 5 Dec 2026

### Inferences
- The app's fetcher should use its own honest user agent (not an AI crawler name), respect crawl-delay (one request per feed per cycle easily meets this), and skip NZ Doctor.
- Fetching each feed every 1–2 hours is well within all crawl-delays.

### Gaps
- Newstalk ZB and NZ Herald robots.txt files are very long (896 and 1862 lines); only the generic group and feed-related lines were checked.
- Whether outlets rate-limit by IP (Newsroom returned HTTP 429 to the WebFetch tool for its terms page, which suggests some rate limiting).
