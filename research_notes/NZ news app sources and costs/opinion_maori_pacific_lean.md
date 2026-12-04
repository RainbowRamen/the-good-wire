# NZ independent/opinion, Māori and Pacific media feeds, and outlet lean-rating sources

Research date: 5 December 2026. "Verified" means that during this session I fetched the URL live with curl (browser user-agent) and it returned HTTP 200 with valid RSS/Atom carrying items dated Nov–Dec 2026, unless a different date is noted. "Unverified" means the URL was not confirmed. Item counts and image/snippet presence come from simple tag counts on the fetched XML. They were not inspected by hand item by item.

Legend for the img column: `media:content` / `media:thumbnail` / `enclosure` = a structured image tag that is easy to use as a thumbnail. `<img>` = an image only inside the HTML description, so it has to be parsed out. "none" = no image, so the app needs a fallback tile.

## Which of these have working public RSS, and which are paywalled?

### Takeaway
About 27 of the 31 outlets have a working public feed. The ones without a usable feed are The Spinoff (feed now returns 404), Pacific Media Network (no feed found), Bassett Brash & Hide (bot-check 403), Taxpayers' Union (no feed found), the NZ Herald opinion section (its feed is stale since 2024) and the Newstalk ZB opinion feed (stale since Aug 2026). For the Herald and ZB, the general feeds work. Paywall flags are needed for BusinessDesk (mostly paywalled), NZ Herald (some "premium" stories, marked in the URL) and Substack paid posts, which appear in the feed as previews only.

### Cited Findings — verified feed table

| Outlet | Feed URL (use this) | Status (5 Dec 2026) | Snippet | Image | Paywall | Notes |
|---|---|---|---|---|---|---|
| Newsroom | https://newsroom.co.nz/feed/ | 200, 15 items, latest 4 Dec 2026, verified | yes | `<img>` in HTML | Free to read (donor/member model) | WordPress feed |
| BusinessDesk | https://businessdesk.co.nz/feed → redirects to https://www.businessdesk.co.nz/arc/outboundfeeds/rss/latest/?outputType=xml | 200, 20 items, verified | short teaser (few items) | `media:content` | **Mostly paywalled**. The feed has no premium flag (no "premium"/"subscriber" strings found), so treat the whole outlet as paywalled and use the "find a free alternative" rule | /rss returns 404 |
| The Spinoff | https://thespinoff.co.nz/feed (also tried /feed/, /rss, /rss.xml, /feed.xml, /feed/atom) | **404, not working**. A search-engine cache shows an Atom feed at /feed updated 27 May 2026 | — | — | Free (members model) | Feed appears to have been removed or moved since mid-2026. The homepage has no RSS `<link>`. robots.txt allows `*`. **Needs follow-up**: check the site footer or ask The Spinoff. Fallback is podcast feeds on Megaphone (not articles) |
| Pundit | https://www.pundit.co.nz/content?format=rss | 200, 20 items, latest item 20 Nov 2026, verified | yes (13 of 20) | `media:content` | Free | Squarespace feed (discovered from homepage `<link rel=alternate>`). /rss.xml returns 404 |
| The Daily Blog | https://thedailyblog.co.nz/feed/ | 200, 10 items, latest 4 Dec 2026, verified | yes | none | Free | |
| Kiwiblog | https://www.kiwiblog.co.nz/feed | 200, 20 items, latest 3 Dec 2026, verified | yes | some `<img>` | Free | |
| The Platform | https://www.theplatform.kiwi/feed | 200, 20 items, latest 4 Dec 2026, verified | yes | `enclosure` | Free | Substack-style feed |
| Democracy Project (Bryce Edwards) | https://www.democracyproject.org.nz/feed | 200, 20 items, latest 4 Dec 2026, verified | yes | `enclosure` + `<img>` | Mostly free (Substack; check for paid previews) | The old WordPress feed democracyproject.nz/feed/ is **stale** (latest Mar 2026). Use the new one |
| Bassett, Brash & Hide | https://www.bassettbrashandhide.com/feed | **403**. Redirects to brashandmitchell.com and returns a "Checking Your Request" bot-challenge page. **Unverified** | — | — | Free (historically) | The redirect suggests a rebrand or new domain ("Brash and Mitchell"?), but I could not confirm this. The site blocks automated fetching, so **exclude** unless it can be fetched politely |
| The Standard | https://thestandard.nz/feed/ (old thestandard.org.nz redirects here) | 200, 31 items, latest 4 Dec 2026, verified | yes | `enclosure` | Free | |
| No Right Turn | https://norightturn.blogspot.com/feeds/posts/default | 200 (Atom), 25 items, latest 4 Dec 2026, verified | yes (full text) | none | Free | Blogger. Truncate the snippet |
| Point of Order (NZ) | https://pointofordernz.wordpress.com/feed/ | 200, latest 4 Dec 2026, verified | yes | not checked | Free | **Caution: pointoforder.com is an unrelated US congressional-law blog**, and pointoforder.wordpress.com is a dead 2009 US blog. Use the pointofordernz URL |
| Croaking Cassandra (Michael Reddell) | https://croakingcassandra.com/feed/ | 200, 10 items, latest item 13 Nov 2026, verified | yes | `media:content` | Free | Posts are infrequent |
| Taxpayers' Union | (none found; tried /blog.rss, /blog/rss, /feed, /blog?format=rss) | 404, not found | — | — | Free | NationBuilder site. A feed may exist at `/<blog-slug>.rss`, but I could not find the slug. **Advocacy group, not a news outlet**: label as "advocacy (lobby group)" |
| Te Ao Māori News (Whakaata Māori) | https://www.teaonews.co.nz/arc/outboundfeeds/rss/?outputType=xml | 200, 10 items, latest 4 Dec 2026, verified | minimal (desc tag only at channel level) | `media:content` | Free | Arc XP platform (same as the Herald). Old teaomaori.news/rss.xml redirects to a 404. Not linked from the homepage, so it is not advertised and could change |
| Waatea News / Radio Waatea | https://waateanews.com/feed/ | 200, 10 items, latest 3 Dec 2026, verified | yes | `enclosure` | Free | The waateanews.com site *is* Radio Waatea's news ("Auckland's only Māori radio station") — [Waatea about](https://waateanews.com/about-us/). One feed covers both |
| RNZ Te Ao Māori (Te Manu Korihi) | https://www.rnz.co.nz/rss/te-manu-korihi.xml | 200, 16 items, latest 4 Dec 2026, verified | yes | **none** | Free | RNZ feeds have no images, so the app needs a fallback tile |
| E-Tangata | https://e-tangata.co.nz/feed/ | 200, 10 items, latest 28 Nov 2026, verified | yes | `<img>` | Free (charitable trust) | Weekly long-form |
| Pacific Media Network (PMN News) | (none found; tried /feed, /rss, /rss.xml, /feed.xml, Arc path) | 404, **no public feed found** | — | — | Free | Next.js site with no RSS link. Exclude, or ask PMN. RNZ Pacific is the fallback |
| RNZ Pacific | https://www.rnz.co.nz/rss/pacific.xml | 200, 17 items, latest 4 Dec 2026, verified | yes | none | Free | |
| Kaniva Tonga | https://kanivatonga.co.nz/feed/ | 200, only 4 items, latest 4 Dec 2026, verified | yes | none | Free | Small feed |
| Tagata Pasifika | https://tpplus.co.nz/feed/ (now TP+) | 200, 10 items, latest 2 Dec 2026, verified | yes | `<img>` | Free | tagatapasifika.com no longer resolves (connection failure); the brand moved to tpplus.co.nz |
| Iwi radio / Ngā Kōrero | irirangi.net/feed (no connection), reo.co.nz/feed (404) | not found | — | — | — | No iwi-radio feed found. Waatea and RNZ Te Manu Korihi cover this space |
| The Conversation (NZ edition) | https://theconversation.com/nz/articles.atom | 200 (Atom), 50 items, latest 4 Dec 2026, verified | yes (full summary) | none as a structured tag | Free | Content is CC BY-ND, so republishing is allowed with attribution. The app only needs headline/snippet anyway |
| The Kākā (Bernard Hickey) | https://thekaka.substack.com/feed | 200, 20 items, latest 3 Dec 2026, verified | yes (13 of 20) | `enclosure` + `<img>` | **Mixed**: many posts are for paid subscribers and show only a preview in the feed. Flag as "partly paywalled" | thekaka.co.nz/feed does not resolve from here; use the substack.com URL |
| Max Rashbrooke ("The Rashbrooke Reader") | https://maxrashbrooke.substack.com/feed | 200, 7 items, latest 29 Nov 2026, verified | limited | `enclosure` | Mostly free (check paid previews) | |
| Chris Trotter ("Bowalley Road") | https://bowalleyroad.blogspot.com/feeds/posts/default | 200, but **stale**: latest post 24 Dec 2025 | yes | `media:thumbnail` | Free | christrotter.substack.com/feed has one 2018 post, so not current. Trotter's current main outlet is unverified (he may now publish mainly via The Daily Blog or a new Substack). Mark as inactive |
| Graham Adams | https://grahamadams.substack.com/feed | 200, 20 items, latest 2 Dec 2026, verified | limited | `enclosure` | Mostly free | Adams also writes for The Platform/other outlets |
| Newstalk ZB (opinion) | https://www.newstalkzb.co.nz/opinion/rss | 200, 50 items, but latest is **29 Aug 2026 (stale)** | yes | `media:content` | Free | The general feed https://www.newstalkzb.co.nz/rss/ (redirects to /rssfeed) is 200 and current (4 Dec 2026, 30 items, `media:content`). Opinion pieces would need filtering by URL path or category |
| NZ Herald opinion | https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/opinion/?outputType=xml | 200 but **stale** (2 items, 2024) | — | — | — | Section feed is broken |
| NZ Herald (general) | https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml&_website=nzh | 200, 10 items, latest 4 Dec 2026, verified | **no description** in items | `media:content` | **Some items paywalled**: premium stories have `/premium/` in their URL (6 seen in the feed), so the app can detect and handle them | Opinion has to be identified by URL path (e.g. `/opinion/`) |
| RNZ Politics (bonus) | https://www.rnz.co.nz/rss/political.xml | 200, 17 items, verified | yes | none | Free | |

- RNZ publicly invites RSS use ("Subscribe to RNZ News with RSS" on its site) — [RNZ](https://www.rnz.co.nz/about/terms-of-use)
- The Spinoff /feed was indexed as an Atom feed last updated 27 May 2026 — [search cache of thespinoff.co.nz/feed](https://thespinoff.co.nz/feed); it returned 404 on 5 Dec 2026 (live check).
- The Spinoff robots.txt allows all user agents except Meta's crawlers — [robots.txt](https://thespinoff.co.nz/robots.txt)
- Te Ao Māori News publishes daily news sitemaps under /arc/outboundfeeds/sitemap-news/ — [teaonews sitemap](https://www.teaonews.co.nz/arc/outboundfeeds/sitemap-news/2026-08-27/)
- Pundit advertises its feed in the page head as https://www.pundit.co.nz/content?format=rss — [Pundit](https://www.pundit.co.nz/)

### Inferences
- Terms of use: I did not find explicit aggregation terms for any of the blogs or Substacks. Publishing an RSS feed generally implies permission to display headline, snippet and link, but not the full text. The app's headline + short snippet + link model is the conservative norm. No Right Turn, Blogger and The Conversation feeds contain full text, so the app must truncate them (e.g. 200–300 characters).
- Thumbnails: RNZ, The Daily Blog, Kaniva Tonga, No Right Turn and The Conversation have no structured image. A tidy fallback tile (outlet logo or colour block) is essential for these. Hot-linking images from WordPress sites is generally tolerated but not explicitly permitted. Herald and BusinessDesk images come from their own resizer CDN.
- Paywall handling: BusinessDesk should be marked `paywall: hard` at outlet level. The Herald needs per-item detection (`/premium/` in the URL). Substack (Kākā etc.) has paid posts mixed in. The feed does not reliably mark them, so they need a per-item heuristic (very short content, or "preview"/"subscribe" text) or a `paywall: partial` label.
- Several "obvious" URLs point at the wrong site (pointoforder.com is a US blog) or a dead one (the old Democracy Project WordPress, Bowalley Road, the ZB opinion feed). The source config should store a `last_verified` date, and the app should flag feeds with no new items for more than 60 days.

### Gaps
- The Spinoff's current feed URL (if any) — 404 on all tried paths. Needs follow-up with The Spinoff.
- PMN News and Taxpayers' Union: no feed found. NationBuilder feed slug unknown.
- Bassett Brash & Hide: blocked by a bot challenge. The apparent rebrand or redirect to brashandmitchell.com is unconfirmed.
- Chris Trotter's current active publication venue is unconfirmed.
- Per-site terms of use for RSS reuse were not individually read (no explicit terms found for blogs or Substacks).
- The Herald and Te Ao Māori News Arc feeds are not advertised publicly and may change without notice.

## What existing third-party lean ratings exist for NZ outlets, and can they be cited or reused?

### Takeaway
Media Bias/Fact Check (MBFC) is the only one of the three big raters with meaningful NZ coverage. It rates mainstream outlets (RNZ, Herald, Stuff, 1News, Newstalk ZB, The Spinoff, Newsroom, The Conversation), but none of the blogs, Māori or Pacific outlets. AllSides and Ad Fontes have no NZ outlet ratings that I could find. MBFC ratings can be cited (named plus a link) but not bulk-reproduced without permission. AllSides ratings are CC BY-NC 4.0 (fine for a free family app with attribution) but don't cover NZ. NZ academic work (AUT Trust in News) measures trust, not left/right lean.

### Cited Findings
- MBFC: The Spinoff, **Left-Center**, High factual. "editorial positions that moderately favor the left" (updated 13 May 2026) — [MBFC Spinoff](https://mediabiasfactcheck.com/the-spinoff-bias/)
- MBFC: Newsroom NZ, **Right-Center**, High factual ("editorial positions that slightly align with the right") (updated 13 May 2026) — [MBFC Newsroom](https://mediabiasfactcheck.com/newsroom-new-zealand-bias). Note: this conflicts with common NZ perception of Newsroom as centre or centre-left. Treat with caution.
- MBFC: NZ Herald, **Least Biased** ("on the right side of Least Biased … story selection that very slightly favors the right"), High factual — [MBFC NZ Herald](https://mediabiasfactcheck.com/new-zealand-herald/)
- MBFC: Newstalk ZB, **Right-Center**, High factual ("slightly favor a conservative perspective") — [MBFC Newstalk ZB](https://mediabiasfactcheck.com/newstalk-zb-bias/)
- MBFC: RNZ, **Least Biased**, High factual ("minimal editorializing") — [MBFC RNZ](https://mediabiasfactcheck.com/rnz-radio-new-zealand-bias/)
- MBFC: Stuff, **Left-Center**, High — [MBFC Stuff](https://mediabiasfactcheck.com/stuff/); 1News, **Left-Center**, High — [MBFC 1News](https://mediabiasfactcheck.com/1news-new-zealand/)
- MBFC: The Conversation (global), **Least Biased**, Very High factual — [MBFC The Conversation](https://mediabiasfactcheck.com/the-conversation/)
- MBFC also has pages for Newshub (now defunct), Timaru Herald, Waikato Times and "NZ Report" — [search results listing](https://mediabiasfactcheck.com/newshub-bias/)
- MBFC had **no page** (404 at the expected slug) for The Daily Blog, Kiwiblog, The Platform, The Standard, BusinessDesk, Te Ao Māori News, E-Tangata or Pundit (live check, 5 Dec 2026). The guessed slugs might differ, so this is not proof of absence.
- MBFC reuse terms: use "beyond fair use" requires permission. Its scoring is described as proprietary. Data is licensed through an API (a limited version on RapidAPI requires attribution and a link to MediaBiasFactCheck.com; full access by contacting editor@mediabiasfactcheck.com) — [MBFC Fair Use Policy](https://mediabiasfactcheck.com/fair-use-policy), [MBFC Data API](https://mediabiasfactcheck.com/mbfcs-data-api), [MBFC FAQ](https://mediabiasfactcheck.com/frequently-asked-questions/)
- AllSides: ratings are licensed **CC BY-NC 4.0**. Non-commercial use is allowed with the attribution line "AllSides Media Bias Ratings™ by AllSides.com are licensed under a Creative Commons Attribution-NonCommercial 4.0 International License". Commercial use needs a licence — [AllSides trademark/attribution guidelines](https://www.allsides.com/content/normal/guidelines-using-allsidestm-trademarks), [AllSides terms](https://www.allsides.com/content/terms-use)
- AllSides: no rating found for the NZ Herald, Stuff or RNZ. Searches only returned unrelated US "Herald" titles — [AllSides Herald News (US)](https://www.allsides.com/news-source/herald-news-media-bias)
- Ad Fontes Media: charts and ratings are copyrighted. A paid "Standard License" covers most non-commercial uses. Reproduction or derivative works need permission or a licence (only fair use is excepted) — [Ad Fontes copyright & usage](https://adfontesmedia.com/copyright-and-usage-info/). I found no NZ outlet ratings from Ad Fontes directly. Ground News shows the Herald's average as "Center", drawing on Ad Fontes and MBFC — [Ground News NZ Herald](https://ground.news/interest/nz-herald)
- AUT JMAD *Trust in News in Aotearoa New Zealand 2026* (Myllylahti & Treadwell, April 2026): general trust rose from 32% to 37%, with 18 NZ brands rated for **trust** (not lean). The ODT was the second most trusted brand — [AUT news release](https://www.aut.ac.nz/news/stories/trust-in-news-up-significantly-in-2026), [1News coverage](https://www.1news.co.nz/2026/04/15/trust-in-nz-news-edges-up-but-nearly-four-in-five-still-avoid-it-survey/), [ODT coverage](https://www.odt.co.nz/node/3608232)
- 78% of New Zealanders avoid news to some degree (record high) — [1News](https://www.1news.co.nz/2026/04/15/trust-in-nz-news-edges-up-but-nearly-four-in-five-still-avoid-it-survey/). This is relevant to the app's calm mode and good-news features.
- The BSA has also published a Trust in News Media report — [BSA PDF](https://www.bsa.govt.nz/assets/FINAL-BSA-Trust-in-News-Media-Report.pdf) (not read in detail).
- A Curia "media bias poll" exists (Curia is David Farrar's polling firm) — [Everand article](https://www.everand.com/article/656217958/Behind-The-Headlines-Investigating-Curia-s-Latest-Media-Bias-Poll-Findings) (not read; the commissioning party is unknown, so treat it with caution).

### Inferences
- Recommended approach: the app should use its **own editable lean ratings** with a short note. Where MBFC has rated an outlet, the note can say "MBFC rates X as Left-Center (May 2026)" with a link. That is a citation, not reproduction, and fits fair use. Do not bulk-import MBFC data without permission. AllSides data could be reused (CC BY-NC) but it has no NZ coverage.
- MBFC is a US-centric, single-founder rating with a US left/right frame. Its Newsroom "Right-Center" rating looks out of step with NZ perceptions, so notes should present MBFC as one data point, not authority.
- AUT trust data could support a separate "trust" indicator but cannot be used as evidence of lean.

### Gaps
- No NZ academic study rating outlets on a left/right scale was found.
- I did not read the AUT 2026 PDF for per-brand trust scores.
- I did not check MBFC pages for every Māori or Pacific outlet slug variant.

## Proposed lean for each outlet (editable defaults), with justification

### Takeaway
Self-described or authorship-based evidence supports clear leans for most partisan blogs. Mainstream and Māori/Pacific news outlets should mostly be "centre" or "unrated" rather than given a left/right lean. "Lean" is a poor fit for indigenous and community media, so they should be marked unrated with a note. Ratings below are proposals. Items marked [background] rely on well-known public facts that I did not re-verify with a live source this session.

### Cited Findings — proposed ratings

| Outlet | Proposed lean | One-line justification & evidence |
|---|---|---|
| The Spinoff | Centre-left → **left** (app has 3 buckets: suggest *left*) | MBFC: Left-Center, "editorial positions that moderately favor the left" — [MBFC](https://mediabiasfactcheck.com/the-spinoff-bias/) |
| Newsroom | **Centre** | Describes itself as "an independent New Zealand news and current affairs site" — [Newsroom about](https://newsroom.co.nz/about-newsroom/). MBFC says Right-Center — [MBFC](https://mediabiasfactcheck.com/newsroom-new-zealand-bias). The evidence conflicts, so choose centre and note the MBFC rating |
| BusinessDesk | **Centre** (business news) | Business/economic news service, no MBFC rating. Thin evidence, so "unrated" is acceptable |
| Pundit | **Unrated** (or centre-left, multi-author) | Multi-author commentary site with contributors across the spectrum [background]. No third-party rating |
| The Daily Blog | **Left** | Self-described as "Aotearoa's largest collective of left-wing political commentators and progressive opinion shapers" — [Daily Blog about](https://thedailyblog.co.nz/about/) |
| Kiwiblog | **Right** | Personal blog of David Farrar — [Kiwiblog about](https://www.kiwiblog.co.nz/about). Farrar is a long-time National Party-aligned pollster (Curia) and former National staffer [background] |
| The Platform | **Right** | Founded by broadcaster Sean Plunket as a "free speech" alternative. Its host line-up and commentary are mostly right-of-centre or anti-"woke" [background]. No third-party rating |
| Democracy Project (Bryce Edwards) | **Centre** (heterodox) | Political-scientist commentary that criticises all parties, especially on lobbying and integrity [background]. Could be "unrated" |
| Bassett Brash & Hide | **Right** | Written by Don Brash (former National and ACT leader) and Rodney Hide (former ACT leader), with Michael Bassett (former Labour minister) [background]. Feed currently blocked, see above |
| The Standard | **Left** | Labour/left-movement group blog. Its own About FAQ addresses its "political angle" — [The Standard about](https://thestandard.nz/about/). Labour-aligned per long-standing public record [background] |
| No Right Turn | **Left** | Pseudonymous blogger (Idiot/Savant) writing from a left-liberal, Green-leaning, civil-liberties stance; the title itself signals it [background] |
| Point of Order (NZ) | **Right** (centre-right) | Run by veteran press-gallery and business journalists; mostly market-liberal commentary [background]. No third-party rating. Use "unrated" if unsure |
| Croaking Cassandra | **Centre** (economics, heterodox) | Michael Reddell: 30+ years in economic analysis and policy, mostly at the Reserve Bank — [about](https://croakingcassandra.com/about/). His critiques of RBNZ and fiscal policy target both governments [background]. Some readers would place him centre-right |
| Taxpayers' Union | **Right – advocacy** | Lobby group campaigning for lower taxes and spending [background]. Must carry an "advocacy group" label, not a news label |
| Te Ao Māori News | **Unrated** (Māori public media) | Publicly funded Māori broadcaster's news service. No MBFC rating. Lean is not a good fit, so note "Māori public-service news" |
| Waatea News / Radio Waatea | **Unrated** (lean left on Māori policy) | Urban Māori Authority-owned radio station ("Auckland's only Māori radio station") — [Waatea about](https://waateanews.com/about-us/). Talkback and commentary are often critical of the current coalition [background]. Suggest unrated with a note |
| RNZ Te Ao Māori | **Centre** | Part of RNZ. MBFC rates RNZ Least Biased — [MBFC RNZ](https://mediabiasfactcheck.com/rnz-radio-new-zealand-bias/) |
| E-Tangata | **Unrated** (left-leaning on Māori/Pasifika issues) | Long-form Māori and Pasifika Sunday magazine with a kaupapa-driven perspective [background]. No third-party rating |
| PMN News | **Unrated** | Pacific public-funded network. No feed, no rating |
| RNZ Pacific | **Centre** | RNZ: MBFC Least Biased — [MBFC RNZ](https://mediabiasfactcheck.com/rnz-radio-new-zealand-bias/) |
| Kaniva Tonga | **Unrated** | Tongan community news. No evidence |
| Tagata Pasifika (TP+) | **Unrated** (centre) | Long-running Pacific current affairs programme (publicly funded) [background]. No rating |
| The Conversation NZ | **Centre** | MBFC: Least Biased, Very High factual — [MBFC](https://mediabiasfactcheck.com/the-conversation/). Academic authors vary |
| The Kākā (Bernard Hickey) | **Left** | Economics journalist who argues for higher public investment, tax reform and housing intervention [background]. No third-party rating |
| Max Rashbrooke | **Left** | Author on inequality and wealth taxes; senior research fellow (Victoria Univ.) [background] |
| Chris Trotter (Bowalley Road) | **Left** (old-left) | Long-time left-wing commentator and former NewLabour activist [background]. Feed inactive since Dec 2025 |
| Graham Adams | **Right** (centre-right) | Columnist critical of co-governance, published widely by right-leaning outlets such as The Platform [background]. No third-party rating. Choose "unrated" if this is too weak |
| Newstalk ZB opinion | **Right** (centre-right) | MBFC: Right-Center, "slightly favor a conservative perspective" — [MBFC](https://mediabiasfactcheck.com/newstalk-zb-bias/) |
| NZ Herald opinion | **Centre** | MBFC: Least Biased (very slightly right in story selection) — [MBFC](https://mediabiasfactcheck.com/new-zealand-herald/). Opinion columnists span left and right, so the outlet is centre while individual columnists vary |

### Inferences
- With only three buckets (left/centre/right), "centre-left" sources such as The Spinoff are hard to place. Consider allowing a note such as "left-leaning (MBFC: Left-Center)" so users understand it is softer than The Daily Blog.
- For multi-author opinion sections (Herald, ZB, Pundit, The Conversation), lean is better attributed per columnist in a later phase. The outlet-level rating should be centre or unrated, with a note.
- Every rating marked [background] should be shown in the app note as "editor's assessment" rather than as a cited third-party rating, so users can see it is a judgement call.
- For balance in the opinion section, available feeds give roughly equal coverage: left (Daily Blog, Standard, No Right Turn, Kākā, Rashbrooke), right (Kiwiblog, Platform, Point of Order, Graham Adams, ZB), centre (Newsroom, Democracy Project, Croaking Cassandra, Conversation, Herald).

### Gaps
- No independent, citable lean rating exists for any NZ blog, Substack, Māori or Pacific outlet. All of those proposals rest on self-description or [background] knowledge, not live-verified sources.
- The ownership of Waatea (Manukau Urban Māori Authority) and the authorship of Point of Order were not re-verified this session.
- Whether Bassett Brash & Hide has renamed or merged is unconfirmed.
