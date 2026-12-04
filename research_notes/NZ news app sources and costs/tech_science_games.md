# Interests section feeds: technology, innovation, science and games (NZ and global)

Method note (applies to every "VERIFIED" mark below): on 2026-12-05 (NZ) each feed URL was fetched live with a Python script (standard TLS verification, honest non-browser user agent "FamilyNewsFeedCheck/0.1"-style, no spoofing). Recorded: HTTP status, whether the response is an RSS/Atom feed, item count, whether items carry an image (media:content / media:thumbnail / image enclosure / inline img), whether a description/summary is present, the newest item date and an estimated posts per day (from the spread of item dates in the feed). Rate estimates of "0.0/day" or missing are a date-parsing artefact, not a dead feed. A 403/429 means the site blocked our automated client; I did NOT retry with a fake browser user agent, because the production app would face the same block and spoofing to get around bot protection is not appropriate. "UNVERIFIED" means not live-fetched successfully. Live-fetch results are my own observations and have no external URL; the feed URL itself is given as the source.

## Which feeds work now (December 2026) and which have been discontinued or moved?

### Takeaway
Almost all major global tech, science and games feeds work and include thumbnails and snippets. The weak spot is NZ: RNZ has no technology or science feed any more, Stuff's section feeds are gone (410/404), and The Spinoff, Royal Society Te Apārangi, University of Canterbury, NZGDA and Gameplanet (now Overkill) returned no usable feed. Usable NZ tech/science feeds are NZ Herald Technology, itbrief.co.nz, Techday, Reseller News, Newsroom (all sections), Science Media Centre NZ, NIWA and Rocket Lab. Dicebreaker's feed (and site output) has been frozen since May 2024.

### Cited Findings

**NZ and AU (VERIFIED working)**
- NZ Herald Technology: 200, 10 items, images yes, snippets yes, ~3/day; newest 2026-12-04 — [feed](https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/technology/?outputType=xml&_website=nzh). Old URL `nzherald.co.nz/technology/rss/` = 404.
- itbrief.co.nz (NZ IT news, same publisher family as Techday): 200, 10 items, no images in feed, snippets yes, ~24/day (heavy press-release volume) — [feed](https://itbrief.co.nz/feed)
- Techday NZ: 200, 10 items, no images, snippets, ~8/day — [feed](https://techday.co.nz/feed)
- Reseller News NZ: `/rss/` redirects to `/feed/`; 200, 20 items, images, ~3/day — [feed](https://www.reseller.co.nz/feed/)
- Computerworld NZ: old `computerworld.co.nz/rss/` now redirects to an HTML page at computerworld.com/nz. `computerworld.com/nz/feed/` returns a working feed (20 items, images, ~2.6/day) but its content is identical to the global Computerworld feed, i.e. it is not NZ-specific — [feed](https://www.computerworld.com/nz/feed/)
- Newsroom (all sections, includes science): 200, 15 items, images, ~14/day. Section feeds (`/category/science/feed/`, `/tag/science/feed/`) 404 or redirect to an article — [feed](https://newsroom.co.nz/feed/)
- Science Media Centre NZ: 200, 10 items, no images, snippets, ~0.8/day — [feed](https://www.sciencemediacentre.co.nz/feed/)
- NIWA: `niwa.co.nz/news/rss.xml` 404 but `niwa.co.nz/rss.xml` 200, 10 items, no images, newest 2026-11-30 — [feed](https://niwa.co.nz/rss.xml). (NIWA merged into Earth Sciences New Zealand; `earthsciences.nz/rss.xml` 404 and earthsciencesnz.com does not resolve; no ESNZ feed found.)
- Rocket Lab updates: `rocketlabusa.com/updates/rss/` redirects to rocketlabcorp.com; 200, 47 items, images, ~0.2/day, newest 2026-11-27 — [feed](https://rocketlabcorp.com/updates/rss/)
- Grinding Gear Games (Path of Exile news, Auckland studio): 200, 29 items, no images, ~0.4/day — [feed](https://www.pathofexile.com/news/rss)
- Press Start (AU games): 200, 108 items, images, ~3.5/day — [feed](https://press-start.com.au/feed/)
- Stuff general feed: 200, 69 items, images, ~7.6/day (general news, not tech) — [feed](https://www.stuff.co.nz/rss)
- The Conversation NZ edition: all articles 200 (~3/day); health 200 (~5/day); environment 200; no images in Atom; `/nz/technology/articles.atom` and `/nz/science-technology/articles.atom` 404 — [all](https://theconversation.com/nz/articles.atom), [health](https://theconversation.com/nz/health/articles.atom)

**NZ (NOT working / discontinued / moved)**
- RNZ `/rss/technology.xml` and `/rss/science.xml` return 200 but contain one stale item dated 2011-06-24 (dead). RNZ's official RSS page lists no technology or science feed; nearest are Health, In Depth, National, World — [RNZ RSS page](https://www.rnz.co.nz/rss)
- Stuff `/rss/technology`, `/rss/science` = 404; `/technology/rss` = 410 Gone (live fetch).
- The Spinoff: `thespinoff.co.nz/feed`, `/feed/`, `/rss`, `/tech/feed` all 404 to our client. Conflict: a search index shows `thespinoff.co.nz/feed` as an Atom feed last updated around May 2026 — [search result](https://thespinoff.co.nz/feed). Possibly removed after May 2026 or blocked to non-browser clients. UNVERIFIED.
- Royal Society Te Apārangi: `/feed/` 404; `/news/feed/` redirects to an HTML page; no feed link on homepage (live fetch).
- University of Canterbury news: `/news/rss`, `/news-and-events/news/rss` 404; no feed link found. University of Auckland `news.rss` redirects to an HTML page.
- NZ Game Developers Association: `/feed`, `/news/feed/` 404, no feed link on homepage.
- Gameplanet: `gameplanet.co.nz/rss/` redirects to overkill.co.nz homepage (Gameplanet appears to have been rebranded/merged into Overkill); `overkill.co.nz/feed/` 404; no feed link on homepage.
- Callaghan Innovation: not tested (the agency was disestablished/its functions moved in 2025 under government science reforms — not verified here; treat as gap).

**Global tech / AI / robotics (VERIFIED working unless noted)**
- Ars Technica main ~15/day; Ars Science ~1.3/day; Ars Gaming ~0.4/day; Ars AI ~1.5/day; all images+snippets — [main](https://feeds.arstechnica.com/arstechnica/index), [science](https://feeds.arstechnica.com/arstechnica/science), [gaming](https://feeds.arstechnica.com/arstechnica/gaming), [AI](https://arstechnica.com/ai/feed/)
- The Verge main ~31/day; Verge AI ~18/day; images — [main](https://www.theverge.com/rss/index.xml), [AI](https://www.theverge.com/rss/ai-artificial-intelligence/index.xml)
- IEEE Spectrum all, Robotics (~0.3/day), AI (~0.7/day); 30 items each, images — [all](https://spectrum.ieee.org/feeds/feed.rss), [robotics](https://spectrum.ieee.org/feeds/topic/robotics.rss), [AI](https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss)
- MIT Technology Review all (~3/day) and AI topic (~2.8/day); images — [all](https://www.technologyreview.com/feed/), [AI](https://www.technologyreview.com/topic/artificial-intelligence/feed)
- TechCrunch all (~22/day) and AI (~10/day); no images detected in feed — [all](https://techcrunch.com/feed/), [AI](https://techcrunch.com/category/artificial-intelligence/feed/)
- The Register: `headlines.atom` now redirects to an api.theregister.com RSS endpoint; 50 items, images, ~27/day. The `/science/headlines.atom` section URL redirects to the SAME all-site feed (section filtering lost) — [feed](https://www.theregister.com/headlines.atom)
- Engadget ~15/day, images — [feed](https://www.engadget.com/rss.xml)
- Wired all (~25/day), AI tag (~3.5/day), Science (~1.9/day); images — [all](https://www.wired.com/feed/rss), [AI](https://www.wired.com/feed/tag/ai/latest/rss), [science](https://www.wired.com/feed/category/science/latest/rss)
- VentureBeat (all and AI): HTTP 429 (rate-limited/blocked) on two attempts. UNVERIFIED — [AI feed](https://venturebeat.com/category/ai/feed/)
- The Robot Report ~1.7/day, images — [feed](https://www.therobotreport.com/feed/)
- Hacker News via hnrss.org: frontpage ~84 items/day churn, best ~15/day; no images (links only, snippet = HN comment counts) — [frontpage](https://hnrss.org/frontpage), [best](https://hnrss.org/best)
- TechXplore (Phys.org network) all ~51/day; robotics ~3/day; machine learning & AI ~14/day; images — [robotics](https://techxplore.com/rss-feed/robotics-news/), [ML/AI](https://techxplore.com/rss-feed/machine-learning-ai-news/)

**Maker / electronics / 3D printing**
- Hackaday ~10/day, images; 3D-printer-hacks category ~0.6/day — [main](https://hackaday.com/blog/feed/), [3D printing](https://hackaday.com/category/3d-printer-hacks/feed/)
- Make: ~0.4/day, images — [feed](https://makezine.com/feed/)
- Raspberry Pi news ~0.4/day, images — [feed](https://www.raspberrypi.com/news/feed/)
- Arduino blog ~0.8/day, images — [feed](https://blog.arduino.cc/feed/)
- CNX Software ~2.7/day, images — [feed](https://www.cnx-software.com/feed/)
- 3DPrint.com ~4.5/day, images — [feed](https://3dprint.com/feed/)
- Prusa blog ~0.1/day (low volume), no images in feed — [feed](https://blog.prusa3d.com/feed/)
- Tom's Hardware: `/feeds/all` redirects to `/feeds.xml`; 50 items, images, ~18/day. `/feeds/3d-printing` 404 — [feed](https://www.tomshardware.com/feeds.xml)
- Adafruit blog: timed out twice (25s). UNVERIFIED — [feed](https://blog.adafruit.com/feed/)
- All3DP: 403 (blocks automated clients). Fabbaloo: 403. UNVERIFIED — [All3DP](https://all3dp.com/feed/), [Fabbaloo](https://www.fabbaloo.com/feed/)

**Space / physics**
- NASA news releases ~8/day, images; NASA Image of the Day ~0.7/day — [news](https://www.nasa.gov/news-release/feed/), [IOTD](https://www.nasa.gov/feeds/iotd-feed/)
- ESA: `/rssfeed/TopNews` redirects to `esa.int/rss/latest-news-homepage.rss`; 200, 15 items, newest 2026-12-04. `/rssfeed/Our_Activities/Space_Science` = 404 (old topic feeds gone). Note: Python's TLS check failed on esa.int on this Windows machine (certificate chain issue), curl succeeded — test in the hosting environment — [feed](https://www.esa.int/rss/latest-news-homepage.rss)
- Space.com: `/feeds/all` -> `/feeds.xml`; 50 items, images, ~14/day — [feed](https://www.space.com/feeds.xml)
- Universe Today: `/feed/` -> `/rss.xml`; 20 items, images, ~5/day — [feed](https://www.universetoday.com/rss.xml)
- Phys.org space ~10/day, physics ~15/day; images — [space](https://phys.org/rss-feed/space-news/), [physics](https://phys.org/rss-feed/physics-news/)
- Quanta Magazine ~0.4/day (5 items), images — [feed](https://www.quantamagazine.org/feed/)
- Physics World ~2.8/day, images — [feed](https://physicsworld.com/feed/)
- New Scientist all (`/feed/home/` -> `/feed/`) ~34/day; Space subject feed ~0.5/day; images — [all](https://www.newscientist.com/feed/), [space](https://www.newscientist.com/subject/space/feed/)
- Scientific American: both legacy `rss.sciam.com/ScientificAmerican-Global` and `/platform/syndication/rss/` work; 50 items, ~5/day, no images — [feed](https://www.scientificamerican.com/platform/syndication/rss/)
- ScienceAlert ~7.7/day, images — [feed](https://www.sciencealert.com/feed)
- Planetary Society ~0.4/day, no images — [feed](https://www.planetary.org/rss/articles)
- SpaceNews: 403 to our client. UNVERIFIED — [feed](https://spacenews.com/feed/)

**Health / medical tech**
- STAT ~16/day, images — [feed](https://www.statnews.com/feed/)
- Medical Xpress ~139/day (very high volume), images — [feed](https://medicalxpress.com/rss-feed/). (`/rss-feed/medical-research-news/` 404.)
- NZ Doctor: 200, 10 items, no images, newest 2026-12-03 — [feed](https://www.nzdoctor.co.nz/rss.xml)
- The Conversation NZ health ~5/day — [feed](https://theconversation.com/nz/health/articles.atom)
- MobiHealthNews 403; Fierce Biotech 403 (both blocked automated clients); Medgadget connection timeout. UNVERIFIED — [MobiHealthNews](https://www.mobihealthnews.com/feed), [Fierce Biotech](https://www.fiercebiotech.com/rss/xml), [Medgadget](https://www.medgadget.com/feed)

**Video games (all VERIFIED, all with images and snippets)**
- Rock Paper Shotgun ~9/day — [feed](https://www.rockpapershotgun.com/feed)
- Eurogamer ~11/day — [feed](https://www.eurogamer.net/feed)
- PC Gamer ~97/day (very high, likely includes deals/guides) — [feed](https://www.pcgamer.com/rss/)
- Polygon (`/rss/index.xml` -> `/feed/`), estimate ~121/day from only 10 items, likely inflated; treat as high volume — [feed](https://www.polygon.com/feed/)
- Kotaku (`/rss` -> `/feed`) ~19/day — [feed](https://kotaku.com/feed)
- IGN (Feedburner) ~50/day — [feed](https://feeds.feedburner.com/ign/all)
- GameSpot mashup 15 items — [feed](https://www.gamespot.com/feeds/mashup/)
- VGC ~48/day — [feed](https://www.videogameschronicle.com/feed/)
- Nintendo Life ~17/day; Push Square ~21/day; Pure Xbox ~8/day — [NL](https://www.nintendolife.com/feeds/latest), [PS](https://www.pushsquare.com/feeds/latest), [PX](https://www.purexbox.com/feeds/latest)
- GamesIndustry.biz ~6/day — [feed](https://www.gamesindustry.biz/feed)
- Game Developer (ex-Gamasutra) ~2/day — [feed](https://www.gamedeveloper.com/rss.xml)

**Indie games (VERIFIED)**
- itch.io featured games ~0.4/day, images; itch.io newest games ~1.3/day in feed window (unfiltered, quality varies) — [featured](https://itch.io/feed/featured.xml), [newest](https://itch.io/games/newest.xml)
- Indie Games Plus ~0.4/day, images — [feed](https://indiegamesplus.com/feed)
- IndieGameReviewer ~0.3/day, no images — [feed](https://indiegamereviewer.com/feed/)

**Board and card games**
- Shut Up & Sit Down: 200, 99 items, images, newest 2026-12-02 (low volume, a few a week) — [feed](https://www.shutupandsitdown.com/feed/)
- BoardGameGeek News (blog 1): `boardgamegeek.com/rss/blog/1` 200, 23 items, images, ~0.8/day; `/blog/1/rss` 403 — [feed](https://boardgamegeek.com/rss/blog/1)
- Board Game Wire: `/feed/` 404 but `/index.php/feed/` 200, 10 items, images, ~0.6/day — [feed](https://boardgamewire.com/index.php/feed/)
- Meeple Mountain ~1.1/day — [feed](https://www.meeplemountain.com/feed/)
- Board Game Quest ~0.8/day — [feed](https://www.boardgamequest.com/feed/)
- Tabletop Gaming (UK magazine) ~0.6/day — [feed](https://www.tabletopgaming.co.uk/feed)
- The Dice Tower: `dicetower.com/rss.xml` 200, 10 items, no images, newest 2026-12-03 — [feed](https://dicetower.com/rss.xml)
- Bell of Lost Souls ~9.6/day (miniatures/RPG heavy) — [feed](https://www.belloflostsouls.net/feed)
- Dicebreaker: feed returns 200 but newest item is 2024-05-21 (frozen) — [feed](https://www.dicebreaker.com/feed). Background: after IGN bought parent Gamer Network in May 2024, Dicebreaker's editor-in-chief and senior staff were cut and the site went quiet — [Board Game Wire](https://boardgamewire.com/index.php/2024/06/12/dicebreakers-future-remains-unclear-as-silenced-site-&), [Aftermath](https://aftermath.site/dicebreaker-layoffs-board-games-website-ign-gamer-network)

### Inferences
- The Interests section can be served almost entirely by global feeds; NZ tech/science will be thin. NZ Herald Tech, itbrief/Techday, Newsroom (filter by keyword), Science Media Centre, NIWA and Rocket Lab are the realistic NZ sources. RNZ tech/science stories could only be picked up from RNZ National/In Depth feeds by keyword, but see RNZ's terms below.
- Several high-volume feeds (Medical Xpress ~139/day, PC Gamer ~97/day, Polygon, IGN, VGC, HN frontpage, TechXplore all) need a per-source cap (e.g. top 5–10 per fetch) so they don't swamp the section.
- Feeds without images (TechCrunch, itbrief, Techday, SMC, NIWA, SciAm, Conversation, Planetary Society, Dice Tower, Prusa, IndieGameReviewer, GGG, HN) need the "tidy fallback" thumbnail (e.g. outlet logo / topic icon). Fetching og:image from article pages would mean scraping and should be avoided unless terms allow.
- Redirected feeds (Register, Tom's Hardware, Space.com, Universe Today, ESA, Polygon, Kotaku, Reseller, Rocket Lab) should be stored at their final URL in the config.
- Sites returning 403/429 to an honest automated client (All3DP, Fabbaloo, SpaceNews, MobiHealthNews, Fierce Biotech, VentureBeat, BGG `/blog/1/rss`) should be left out of the starter set rather than worked around.

### Gaps
- Could not confirm whether The Spinoff feed still exists (404 to us vs. search index showing it in 2026).
- Adafruit and Medgadget timed out — may be transient; retest from the hosting server.
- No NZ games-industry feed found (NZGDA, Gameplanet/Overkill, NZ indie studios). No Callaghan Innovation, Royal Society, UC or Auckland University feeds found; Callaghan Innovation's current status was not researched.
- Posts/day figures are estimates from a single snapshot of each feed's item window.

## Which sources are paywalled or have restrictive terms on RSS use?

### Takeaway
MIT Technology Review, Wired, Scientific American and New Scientist are metered/subscription sites; STAT has a paid STAT+ tier; SpaceNews is reported as paywalled; NZ Herald has Premium (paywalled) stories that appear in its feeds. Under the brief ("prefer free, hide if no free version") these should either be excluded or have paywalled items filtered. RNZ's RSS terms explicitly say personal use only. The Conversation is the safest reuse source.

### Cited Findings
- RNZ: "These feeds are for personal use only"; feed text/audio may not be posted to a website or distributed to third parties without express permission from Radio New Zealand — [RNZ RSS page](https://www.rnz.co.nz/rss)
- MIT Technology Review: non-subscribers get three free articles per month — [MIT TR help](https://cdn.technologyreview.com/help)
- Scientific American operates a paywall with a small number of complimentary articles per month (figure of three is from an older announcement and may have changed) — [SciAm blog](https://www.scientificamerican.com/blog/at-scientific-american/scientific-american-launches-new-paywall/)
- Wired runs a metered paywall (launch-era figure four free articles/month; current number unconfirmed) — [Nieman Lab](https://niemanlab.org/?p=153593)
- SpaceNews is paywalled per a 2025-era critique — [jatan.space](https://jatan.space/paywalled-spacenews-and-disregard-for-archiving-in-journalism.md)
- BoardGameGeek XML API: non-commercial only; commercial use requires a licence; must credit BGG and show "Powered by BGG" logo on public-facing uses; data must not be modified; may not be used to train AI; licence revocable — [BGG XML API Terms (wiki mirror)](https://rpggeek.com/wiki/page/XML_API_Terms_of_Use), [BGG XML API Commercial Use](https://rpggeek.com/wiki/page/BGG_XML_API_Commercial_Use)
- New Scientist: subscription site; free-article allowance not found in sources — [Press Gazette 2026 subscription list](https://pressgazette.co.uk/paywalls/biggest-subscription-news-websites-2026/) (listing only; allowance not confirmed)

### Inferences
- Paywall status per outlet for config: Free = Ars Technica, The Verge (has a subscription option since 2025 but most news is free — not verified here), IEEE Spectrum, TechCrunch, The Register, Engadget, Robot Report, Hackaday, Make:, Raspberry Pi, Arduino, CNX, 3DPrint.com, Tom's Hardware, Prusa, NASA, ESA, Space.com, Universe Today, Phys.org/TechXplore/Medical Xpress, Quanta, Physics World, ScienceAlert, Planetary Society, The Conversation, SMC NZ, NIWA, Rocket Lab, all listed games and board-game sites, itbrief/Techday, Reseller News, Newsroom. Metered/paywalled = MIT Technology Review, Wired, Scientific American, New Scientist, SpaceNews, STAT (STAT+ items only), NZ Herald (Premium items only), NZ Doctor (likely partly subscriber-only — unverified).
- For NZ Herald Tech and STAT, include the feed but filter out items flagged premium (NZH Premium links / STAT+ in URL or category) — needs checking at build time.
- Most commercial publishers' general terms forbid republishing full content but RSS is published for syndication of headlines/links; showing headline + short snippet + link (as the brief specifies) is the conventional low-risk use. RNZ is the explicit exception — ask RNZ for permission or keep RNZ to headline+link only, and flag as a risk.
- The Conversation publishes under Creative Commons (CC BY-ND), making it the lowest-risk source for snippets (not re-verified in this session).

### Gaps
- Did not fetch individual terms-of-use pages for each global publisher (Future plc, Vox Media, Condé Nast, Ziff Davis, IGN/Gamer Network); RSS-specific terms for those are unverified.
- Current free-article counts for Wired, New Scientist and SciAm in 2026 not confirmed.
- Whether NZ Doctor and The Verge items in RSS are paywalled was not checked.

## Does BoardGameGeek's API/terms permit this use?

### Takeaway
For a free, ad-free family app, BGG's XML API terms allow non-commercial use with attribution ("Powered by BGG" logo), but since 2025 applications appear to need a registered application token. The app does not need the API at all: the BGG News RSS feed (boardgamegeek.com/rss/blog/1) works without registration and is enough for headlines + links.

### Cited Findings
- XML API terms limit use to non-commercial purposes; ads, paid features, merchandise or supporting another commercial enterprise count as commercial — [BGG XML API Commercial Use](https://rpggeek.com/wiki/page/BGG_XML_API_Commercial_Use)
- Non-commercial users must credit BGG, show the "Powered by BGG" logo on public-facing uses, not modify data, and must not use data to train AI; BGG can terminate at any time — [XML API Terms of Use](https://rpggeek.com/wiki/page/XML_API_Terms_of_Use)
- A December 2025 user report says BGG imports in Tellico failed with "unauthorized" and a contributor pointed to requesting an application token on BGG's applications page — [Tellico mailing list, Dec 2025](https://mail.kde.org/pipermail/tellico-users/2025-December/002088.html)
- The official BGG XML API wiki page returned 403 to WebFetch, so registration requirements could not be read first-hand — [BGG XML API](https://boardgamegeek.com/wiki/page/BGG_XML_API)
- Live fetch: `boardgamegeek.com/rss/blog/1` returned 200, 23 items with images and snippets, newest 2026-12-04, no token needed — [feed](https://boardgamegeek.com/rss/blog/1)

### Inferences
- Use the BGG News RSS feed only, credit "BoardGameGeek" as outlet, show headline/snippet/link. Do not use the XML API (avoids token registration and logo requirements). If game data (ratings, images) is wanted later, register an application and display the Powered by BGG logo.
- Keep the app non-commercial (no ads) to stay inside BGG's terms.

### Gaps
- Exact 2025 registration process and whether RSS feeds are covered by the same terms not confirmed from an official BGG page.

## Recommended starter list per topic

### Takeaway
A balanced 32-feed starter set, all VERIFIED live on 2026-12-05, all free to read (paywalled outlets excluded except where noted as optional), with a per-source cap for high-volume feeds.

### Cited Findings
All feeds below were verified live (see first section for status/volume and links). Volume caps are my recommendation.

**AI and robotics (5)**
1. Ars Technica AI — https://arstechnica.com/ai/feed/
2. IEEE Spectrum AI — https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss
3. IEEE Spectrum Robotics — https://spectrum.ieee.org/feeds/topic/robotics.rss
4. The Robot Report — https://www.therobotreport.com/feed/
5. TechXplore Robotics — https://techxplore.com/rss-feed/robotics-news/

**General tech / innovation incl. NZ (5)**
6. NZ Herald Technology (filter Premium) — https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/technology/?outputType=xml&_website=nzh
7. itbrief.co.nz (cap 5/fetch) — https://itbrief.co.nz/feed
8. Reseller News NZ — https://www.reseller.co.nz/feed/
9. Ars Technica main (cap) — https://feeds.arstechnica.com/arstechnica/index
10. The Verge (cap) — https://www.theverge.com/rss/index.xml

**Maker / electronics / 3D printing (5)**
11. Hackaday — https://hackaday.com/blog/feed/
12. Raspberry Pi news — https://www.raspberrypi.com/news/feed/
13. CNX Software — https://www.cnx-software.com/feed/
14. 3DPrint.com — https://3dprint.com/feed/
15. Arduino blog — https://blog.arduino.cc/feed/

**Space and physics (6)**
16. NASA news releases — https://www.nasa.gov/news-release/feed/
17. ESA latest news — https://www.esa.int/rss/latest-news-homepage.rss
18. Rocket Lab updates (NZ link) — https://rocketlabcorp.com/updates/rss/
19. Universe Today — https://www.universetoday.com/rss.xml
20. Quanta Magazine — https://www.quantamagazine.org/feed/
21. Physics World — https://physicsworld.com/feed/

**Science general incl. NZ (2)**
22. Science Media Centre NZ — https://www.sciencemediacentre.co.nz/feed/
23. ScienceAlert — https://www.sciencealert.com/feed

**Health and medical tech (2)**
24. The Conversation NZ – Health — https://theconversation.com/nz/health/articles.atom
25. Medical Xpress (cap 5/fetch) — https://medicalxpress.com/rss-feed/

**PC and console games (4)**
26. Rock Paper Shotgun — https://www.rockpapershotgun.com/feed
27. Eurogamer — https://www.eurogamer.net/feed
28. Nintendo Life — https://www.nintendolife.com/feeds/latest
29. Press Start (AU) — https://press-start.com.au/feed/

**Indie games (2)**
30. itch.io featured — https://itch.io/feed/featured.xml
31. Indie Games Plus — https://indiegamesplus.com/feed

**Board and card games (3)**
32. Shut Up & Sit Down — https://www.shutupandsitdown.com/feed/
33. BoardGameGeek News — https://boardgamegeek.com/rss/blog/1
34. Board Game Wire — https://boardgamewire.com/index.php/feed/

**Optional extras (verified, add later)**: Push Square, Pure Xbox, VGC, GamesIndustry.biz, Game Developer, Ars Gaming, Grinding Gear Games news (NZ studio), Meeple Mountain, Board Game Quest, Tabletop Gaming, Dice Tower, Make:, Prusa blog, Hackaday 3D printing, Tom's Hardware, Space.com, Phys.org space/physics, NIWA, Newsroom (keyword filter for science), Techday, Engadget, The Register, Hacker News best, STAT (filter STAT+), TechXplore ML/AI.
**Paywalled/metered — exclude or mark paywalled**: MIT Technology Review, Wired, New Scientist, Scientific American, SpaceNews.
**Do not use**: RNZ tech/science (dead feeds; RNZ terms personal-use only), Stuff tech/science (gone), Dicebreaker (frozen since 2024), Computerworld NZ (not NZ-specific), The Register section feeds (now all-site), All3DP/Fabbaloo/MobiHealthNews/Fierce Biotech/VentureBeat (block automated clients).

### Inferences
- The list is 34 feeds (slightly above 32 by design so items can be dropped). It is deliberately global-heavy because NZ tech/science feeds are scarce; NZ content comes from NZ Herald Tech, itbrief, Reseller News, SMC, Rocket Lab and Press Start (AU).
- Rough combined volume with caps: ~80–120 new items/day across the Interests section, which is fine for a 1–2 hourly fetch.
- Topic tagging: AI/robotics feeds and maker feeds map cleanly; general tech and science feeds need simple keyword rules (e.g. "3D print", "robot", "Mars", "quantum") to route items into sub-topics.

### Gaps
- No live NZ games-industry or NZ maker feed was found; consider asking the user whether to add specific NZ studios' blogs or Steam news later.
- Health/medical tech is thin on free, non-blocked medtech-specific feeds (MobiHealthNews, Medgadget, Fierce unavailable to automated client).
