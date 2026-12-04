# Australian, world and good-news sources: feeds, terms, paywalls, lean, free news APIs

Research date: 5 December 2026 (NZ time). All feeds marked VERIFIED were fetched live on this date with `curl` using a plain non-browser user agent ("FamilyNewsReader/0.1"), and checked for HTTP status, item count, newest item date, and whether images (`media:thumbnail`, `media:content`, `<enclosure>`, or `<img>` inside the description) and snippets (`<description>`/`<summary>`) are present. "UNVERIFIED" means taken from a search result or documentation only.

## Which outlets have working RSS feeds in late 2026? Which have ended them?

### Takeaway
Most large free outlets still publish working RSS feeds (ABC, SBS topic feeds, Guardian, BBC, Al Jazeera, NPR, DW, France 24, CBC, NYT, Atlantic, Economist, Axios, Vox, ProPublica, and all the "interesting reads" sites tested). The gaps are Reuters (no public RSS since 2020), AP (apnews.com blocks feed requests with 403 and has no official feed), The New Daily and 9News (feed URLs return 404), news.com.au and The Australian (403 or HTML only), and Positive News (403 to non-browser clients). SBS's main `/news/feed` is stale (last items August 2026), but its topic feeds are current.

### Cited findings: Australia (all fetched 5 Dec 2026)
| Outlet | Feed URL | Result | Images / snippet |
|---|---|---|---|
| ABC News (AU) top stories, VERIFIED | https://www.abc.net.au/news/feed/2942460/rss.xml | 200, 25 items, newest 4 Dec 2026 | `media:thumbnail` on every item plus several `media:content` sizes; description snippet |
| ABC Just In, VERIFIED | https://www.abc.net.au/news/feed/51120/rss.xml | 200, 25 items, newest 4 Dec 2026 | same as above |
| ABC (another section feed, id 1534), VERIFIED | https://www.abc.net.au/news/feed/1534/rss.xml | 200, 25 items, current | same |
| SBS News main feed, VERIFIED but STALE | https://www.sbs.com.au/news/feed | 200, 25 items, but newest item 26 Aug 2026 | `enclosure` + `media:content`; snippet |
| SBS "latest" topic, VERIFIED | https://www.sbs.com.au/news/topic/latest/feed | 200, 25 items, newest 4 Dec 2026 | (same format as main feed) |
| SBS Australia topic, VERIFIED | https://www.sbs.com.au/news/topic/australia/feed | 200, 25 items, current | |
| SBS World topic, VERIFIED | https://www.sbs.com.au/news/topic/world/feed | 200, 25 items, newest 3 Dec 2026 | |
| Guardian Australia, VERIFIED | https://www.theguardian.com/australia-news/rss | 200, 20 items, current | 6 `media:content` image sizes per item; description |
| The Conversation AU, VERIFIED | https://theconversation.com/au/articles.atom | 200, 50 entries, current | Atom `<summary>`; no thumbnail element in the feed |
| Crikey, VERIFIED | https://www.crikey.com.au/feed/ | 200, 10 items, newest 4 Dec 2026 | `enclosure` image; description |
| news.com.au, FAILED | https://www.news.com.au/content-feeds/latest-news-national/ (and /latest-news-world/) | 200 but returns an HTML page, not RSS; `https://www.news.com.au/feed/` returns 403 | none usable |
| Sydney Morning Herald, VERIFIED | https://www.smh.com.au/rss/feed.xml | 200, 20 items, current | `enclosure` image (static.ffx.io); one-sentence description |
| The Age, VERIFIED | https://www.theage.com.au/rss/feed.xml | 200, 20 items, current | same format as SMH |
| The New Daily, FAILED | /feed, /feed/, /rss, /news/feed | all 404. robots.txt only disallows /preview and /api (fetched), so this is "no feed found", not "blocked" | |
| 9News, FAILED | /rss, /rss.xml, /national/rss | all 404 | |
| 7News, VERIFIED | https://7news.com.au/feed | 200, 100 items, newest 4 Dec 2026 | `media:content` (about 3 per item); description |
| The Australian, FAILED | https://www.theaustralian.com.au/feed/ | 403 | |

### Cited findings: World (all fetched 5 Dec 2026)
| Outlet | Feed URL | Result | Images / snippet |
|---|---|---|---|
| BBC News top stories, VERIFIED | https://feeds.bbci.co.uk/news/rss.xml | 200, 36 items, current | `media:thumbnail` on every item; description |
| BBC World, VERIFIED | https://feeds.bbci.co.uk/news/world/rss.xml | 200, 36 items, current | same |
| Guardian World, VERIFIED | https://www.theguardian.com/world/rss | 200, 45 items, current | `media:content` (6 per item) |
| Reuters, FAILED | https://www.reuters.com/rssFeed/worldNews | 401. Search sources say the public feeds stopped updating in June 2020 and that Reuters "blocks many automated visitors" — [Feeder](https://feeder.co/knowledge-base/rss-content/reuters-rss-feeds/); [FiveFilters forum](https://forum.fivefilters.org/t/reuters-rss-feeds-are-down/1152); `reutersagency.com/feed/` returned 404 | |
| AP News, FAILED | https://apnews.com/index.rss, /hub/ap-top-news.rss | 403 | A third-party mirror (feedx.net/rss/ap.xml) answered 200, but its newest item was 9 Sep 2026 and it carries full article text. Do not use it (stale, unofficial, and republishes full text). |
| Al Jazeera English, VERIFIED | https://www.aljazeera.com/xml/rss/all.xml | 200, 25 items, current | no image element in the feed; description present |
| NPR News, VERIFIED | https://feeds.npr.org/1001/rss.xml | 200, 10 items, current | `<img>` inside `content:encoded`; description |
| Deutsche Welle, VERIFIED | https://rss.dw.com/rdf/rss-en-all | 200, 149 items, current (RDF format) | no image element; description; links carry `?maca=` tracking parameter |
| France 24, VERIFIED | https://www.france24.com/en/rss | 200, 24 items, current | `media:thumbnail` + `enclosure` |
| CBC World, VERIFIED | https://www.cbc.ca/webfeed/rss/rss-world | 200, 20 items, current | `<img>` inside description |
| The Atlantic, VERIFIED | https://www.theatlantic.com/feed/all/ | 200, 25 entries, current (Atom) | `media:content`; summary |
| The Economist "latest", VERIFIED | https://www.economist.com/latest/rss.xml | 200, 300 items, newest 4 Dec 2026 | no images; description |
| The Economist "international", VERIFIED | https://www.economist.com/international/rss.xml | 200, 300 items, current | |
| NYT World, VERIFIED | https://rss.nytimes.com/services/xml/rss/nyt/World.xml | 200, 57 items, current | `media:content`; one-sentence description |
| Vox, VERIFIED | https://www.vox.com/rss/index.xml | 200, 10 entries, current (Atom) | `<img>` inside content |
| Axios, VERIFIED | https://api.axios.com/feed/ | 200, 100 items, current | `media:thumbnail` + `media:content`; also full `content:encoded` (show only the snippet) |
| ProPublica, VERIFIED | https://www.propublica.org/feeds/propublica/main | 200, 20 items, current | `<img>` in content; full text in `content:encoded` |

"Interesting reads" (all VERIFIED 5 Dec 2026, all current within the last 1 to 2 days):
| Outlet | Feed URL | Images |
|---|---|---|
| Aeon | https://aeon.co/feed.rss | `<img>` in description |
| Psyche | https://psyche.co/feed.rss | `<img>` in description |
| Atlas Obscura | https://www.atlasobscura.com/feeds/latest | `<img>` in description |
| Smithsonian | https://www.smithsonianmag.com/rss/latest_articles/ | `enclosure` |
| Big Think | https://bigthink.com/feed/ | `media:content` |
| Nautilus | https://nautil.us/feed/ | `media:content` |
| Longreads | https://longreads.com/feed/ | `<img>` in content |
| Kottke | https://feeds.kottke.org/main | Atom, 60 entries; almost no images, so a fallback thumbnail is needed |
| The Conversation (global) | https://theconversation.com/global/articles.atom | no images |

### Inferences
- Use ABC + SBS topic feeds + Guardian Australia + The Conversation AU + SMH/The Age headlines as the core of a small Australia section. 7News adds a commercial free-to-air voice. Skip news.com.au, The New Daily, 9News and The Australian, since none has a usable feed.
- For Reuters and AP stories, the free outlets that carry their wire copy (NPR, CBC, ABC, Guardian, Al Jazeera) cover the gap. Google News search feeds limited to `site:reuters.com` are suggested by [Feeder](https://feeder.co/knowledge-base/rss-content/reuters-rss-feeds/), but my live test of that query returned 200 with 0 items. Google News RSS also has its own terms, so I don't recommend it.
- For the four feeds with no image element (Al Jazeera, DW, Economist, Conversation), the app needs the tidy fallback thumbnail. Fetching `og:image` from article pages would mean scraping each article page; it is better avoided or done sparingly where robots.txt allows it.
- The app should flag a feed as stale when its newest item is older than X days (SBS main feed and Guardian "The Upside" both still answer 200 but are stale).

### Gaps
- I did not test section feeds beyond those listed (e.g. ABC section feed IDs other than 2942460, 51120 and 1534).
- The New Daily and 9News may have feeds at other URLs. I found none through the paths tried, and I didn't search their site maps.

## What do terms permit for a personal/non-commercial aggregator showing headline + snippet + link?

### Takeaway
The outlets that state RSS terms allow display of their feeds on a website with attribution, and some explicitly limit this to non-commercial use. The family app (no ads, no revenue, headline + snippet + link) fits within these. BBC allows website use with "BBC News" attribution and no logos. NYT allows "personal use in a news reader or as part of a non-commercial blog". Guardian content is for personal, non-commercial use. ProPublica is Creative Commons. All reserve the right to ask you to stop.

### Cited findings
- BBC: "We encourage the use of BBC News feeds as part of a website, however, we do require that the proper format and attribution is used". Attribution should read "BBC News" or "bbc.co.uk/news". "You may not use any BBC logo or other BBC trademark", and the BBC reserves the right to prevent distribution — [BBC News feeds page](https://www.bbc.co.uk/news/10628494) (fetched via curl, VERIFIED text).
- NYT: "We allow the use of NYTimes.com RSS feeds for personal use in a news reader or as part of a non-commercial blog. We require proper format and attribution… and we reserve the right to require that you cease distributing NYTimes.com content" — [NYT RSS page](https://www.nytimes.com/rss) (VERIFIED text). The NYT Terms of Service also apply to RSS feeds — [NYT Terms of Service](https://help.nytimes.com/hc/en-us/articles/115014893428-Terms-of-Service).
- Guardian: the terms state they cover access "including… RSS feeds" — [Guardian terms](https://www.theguardian.com/help/terms-of-service) (VERIFIED opening text). Secondary sources say the feeds are for personal, non-commercial use and that the terms restrict use with machine learning/AI — [Feeder summary](https://feeder.co/knowledge-base/rss-content/guardian-rss-feeds/), [archived Guardian feeds help, 2012](https://webarchive.library.unt.edu/web/20120110044752/http://www.guardian.co.uk/help/feeds). I could not extract the exact current RSS clause from the live page (UNVERIFIED wording).
- Guardian Open Platform API "Developer" key: "for any non-commercial usage… Up to 1 call per second, Up to 500 calls per day, Access to article text… Free for non-commercial usage". The commercial key covers "training models for generative artificial intelligence services" and other uses, with price depending on usage — [Guardian Open Platform access](https://open-platform.theguardian.com/access/) (VERIFIED text).
- ProPublica: "Unless otherwise noted, you can republish our articles for free under a Creative Commons license", with credit to ProPublica required — [ProPublica Steal Our Stories](https://www.propublica.org/steal-our-stories) (VERIFIED text). Photos are often excluded from the CC licence ("unless otherwise noted"), so show only the feed thumbnail with a link.
- ABC Australia: abc.net.au/conditions redirects to [ABC Terms of Use](https://help.abc.net.au/hc/en-us/articles/360001548096-ABC-Terms-of-Use), which returned 403 to automated fetch. UNVERIFIED: I could not read its RSS/personal-use clauses.

### Inferences
- Keep within the strictest common terms: no ads or revenue, show attribution as the outlet name (text, not logos), show only headline + short snippet (truncate at about 200 to 300 characters even where the feed has full `content:encoded`, e.g. Axios, ProPublica, NPR, Longreads), and link to the original. Load thumbnails from the publisher's image URL (hotlink) rather than re-hosting them.
- Don't feed Guardian (or NYT) text into an AI summariser without checking terms. The Guardian terms reportedly restrict AI/ML use, and the Open Platform marks generative-AI use as commercial. This matters for the "AI vs no AI" decision in step 2: an AI morning digest should use headlines only, or exclude Guardian/NYT.
- Keep a takedown path: every outlet reserves the right to ask you to stop, so the config file should let one outlet be turned off with a single change.
- Risk: as a family app, it may become "public" if hosted on an open URL. Keeping it unlisted, or password-free but not indexed (robots noindex), keeps it closer to "personal use".

### Gaps
- I did not retrieve the RSS terms for ABC, SBS, Al Jazeera, DW, France 24, CBC, NPR, Economist, Atlantic, Axios or Vox. I assume the standard site terms apply (personal, non-commercial). Check before launch: ABC Terms of Use, CBC "RSS terms", and NPR's RSS terms page (NPR's rss.php URL returned 403).

## Which are paywalled / metered, and how can paywalled items be detected?

### Takeaway
Hard or metered paywalls: The Australian (hard, and no feed), SMH/The Age (metered), NYT (metered), The Economist (hard/metered), The Atlantic (metered), Crikey (mostly subscriber-only). Free: ABC, SBS, Guardian, Conversation, 7News, BBC, Al Jazeera, NPR, DW, France 24, CBC, Axios (free web), Vox, ProPublica and the good-news and long-read sites. RSS items do not reliably mark paywalled items, so detection must be per outlet (config flag) plus optional URL/category rules.

### Cited findings
- The Economist feeds return 300 items with descriptions but no images. Article links (e.g. `economist.com/the-world-this-week/2026/12/03/politics`) go to subscriber pages (VERIFIED feed: https://www.economist.com/latest/rss.xml). Paywall status is from my own knowledge, not verified this session.
- SMH/The Age and NYT feeds include all stories, with no "premium" flag seen in the fetched XML (VERIFIED feeds above; absence of a flag from a quick grep only).
- The Australian feed URL is 403 (VERIFIED), so there is no permitted RSS route.
- Feed metadata, MBFC-style ratings and paywall labels are not in the feeds, so the source config must hold `paywall: none | metered | hard | mixed`.

### Inferences
- Simplest rule matching the brief: treat `hard` outlets (Economist, The Australian) as "find a free outlet covering the same story, else hide". For `metered` outlets (NYT, SMH, Age, Atlantic), use the same story-grouping step: if a free outlet covers the story, show the free one first and the metered one as "also covered by". If not, either hide it or show it with a "may be paywalled" label (ask the user which).
- Crikey's feed is live (10 items), but most Crikey articles are subscriber-only. Mark it `mixed`. UNVERIFIED: Crikey's current free/paid split.
- Optional per-item detection: some Guardian/NYT URLs contain markers (e.g. NYT `/athletic/`, Guardian has no paywall). Checking article pages for `isAccessibleForFree: false` in JSON-LD would mean fetching each article. That isn't scraping content, but it is an extra request per item, so do it only if cheap and allowed by robots.txt.

### Gaps
- I did not confirm the 2026 paywall models for each outlet from primary sources (subscription pages). This needs a quick manual check.

## Suggested lean ratings, with evidence

### Takeaway
Use MBFC for Australian outlets and AllSides where it exists for world outlets. Store the rating and a one-line note in the config. Mark outlets without a published rating as "unrated".

### Cited findings
- ABC News Australia: MBFC Left-Center, High factual — [MBFC ABC](https://mediabiasfactcheck.com/abc-news-australia).
- SBS: MBFC Left-Center (-3.4), High factual — [MBFC SBS](https://mediabiasfactcheck.com/special-broadcasting-service-sbs).
- Sydney Morning Herald: MBFC Left-Center, High factual — [MBFC SMH](https://mediabiasfactcheck.com/the-sydney-morning-herald). (The Age is the same publisher, Nine; no separate rating retrieved.)
- news.com.au: MBFC Right-Center, Mostly Factual — [MBFC news.com.au](https://mediabiasfactcheck.com/news-com-au).
- The Australian: MBFC Right-Center, Mixed factual — [MBFC The Australian](https://mediabiasfactcheck.com/the-australian/).
- 9News has an MBFC page — [MBFC 9 News](https://mediabiasfactcheck.com/9-news-australia/) (rating not retrieved).
- A 2023 UTS study scored outlets differently (ABC, Guardian and The Australian 100, SBS 95, Crikey 87.5, SMH 80), which shows ratings vary by method — [UTS 2023](https://www.uts.edu.au/news/2023/03/news-ratings-are) (via search summary).
- BBC News (online): AllSides Center, with a note of some Lean Left story choice — [AllSides BBC](https://www.allsides.com/news-source/bbc-news-media-bias).
- AP: AllSides Center (AP Politics and Fact Check rated Lean Left). Reuters: AllSides Center — [AllSides ratings](https://www.allsides.com/media-bias/ratings) (via search summary).
- MBFC pages could not be fetched directly (blocked to curl). The ratings above come from the search engine's reading of MBFC pages, whose "last updated" dates vary from 2024 to 2026.

### Inferences (suggested defaults, to be edited by the user)
| Outlet | Suggested lean | Basis |
|---|---|---|
| ABC AU, SBS, SMH, The Age | Centre-left | MBFC Left-Center |
| Guardian / Guardian AU | Left (or centre-left) | UNVERIFIED: AllSides is widely known to rate Guardian "Lean Left"; MBFC is known to rate it Left-Center. Not retrieved this session. |
| The Conversation | Centre-left / unrated | no rating retrieved |
| Crikey | Centre-left / unrated | no rating retrieved |
| 7News, news.com.au, The Australian | Centre-right | MBFC news.com.au and The Australian Right-Center; 7News not retrieved |
| BBC, Reuters, AP | Centre | AllSides Center |
| NPR, CBC, NYT, Atlantic, Vox | Centre-left (Vox: left) | UNVERIFIED: commonly published AllSides/MBFC ratings, not retrieved this session |
| Al Jazeera, DW, France 24, Axios, Economist | Centre (mark unrated until checked) | not retrieved |
| Aeon, Psyche, Atlas Obscura, Smithsonian, Big Think, Nautilus, Longreads, Kottke | Unrated (non-political, magazine) | |
| Good-news sites | Unrated | |

### Gaps
- I did not retrieve current AllSides/MBFC ratings for Guardian, NPR, Al Jazeera, Axios, Vox, CBC, DW, France 24, NYT, Atlantic, Economist or 7News. The AllSides search summary confirmed only BBC, AP and Reuters.

## Best free sources for "good news"

### Takeaway
There are reliable, current feeds for Good News Network, Reasons to be Cheerful, Fix the News (Substack), The Optimist Daily, Upworthy and Goodgoodgood. Positive News (UK) blocks non-browser feed requests (403). Guardian "The Upside" and the BBC "stories" feeds still answer but are stale. RNZ's "good-news" feed is a dead placeholder and Stuff's good-news feed returns 410/404. NZ good news will therefore need to come from tagging good-news items in the regular NZ feeds.

### Cited findings (all fetched 5 Dec 2026)
| Source | Feed URL | Result |
|---|---|---|
| Good News Network, VERIFIED | https://www.goodnewsnetwork.org/feed/ | 200, 50 items; newest 26 Nov 2026 (slower cadence); no image element; long description, so truncate |
| Reasons to be Cheerful, VERIFIED | https://reasonstobecheerful.world/feed/ | 200, 10 items, newest 4 Dec 2026; `<img>` in content |
| Fix the News (formerly Future Crunch), VERIFIED | https://fixthenews.com/feed (redirects to https://substack.fixthenews.com/feed) | 200, 20 items, newest 3 Dec 2026; `enclosure` images; Substack. Some posts are likely paid-subscriber-only, so mark it mixed (UNVERIFIED split) |
| The Optimist Daily, VERIFIED | https://www.optimistdaily.com/feed/ | 200, 10 items, newest 4 Dec 2026 |
| Upworthy, VERIFIED | https://www.upworthy.com/feed/ (redirect from /feeds/feed.rss) | 200, 10 items, current; few images; leans heavily to human-interest and viral content, so reduce it under the "celebrity/entertainment reduced" rule |
| Goodgoodgood, VERIFIED | https://www.goodgoodgood.co/articles/rss.xml | 200, 100 items, newest 3 Dec 2026 |
| Positive News (UK), FAILED | https://www.positive.news/feed/ (and /feed, /feed/atom/) | 403 to curl, though robots.txt (fetched) does not disallow /feed. Likely a bot/WAF block: would need a browser-like user agent, which is borderline; better to ask them or skip |
| Guardian "The Upside", STALE | https://www.theguardian.com/world/series/the-upside/rss | 200, 20 items, but newest item 11 Aug 2024; the series appears dormant |
| BBC "stories" feed, STALE | https://feeds.bbci.co.uk/news/stories/rss.xml | 200, 17 items, newest Dec 2022 |
| RNZ "good news", DEAD | https://www.rnz.co.nz/rss/good-news.xml | 200 but content is a placeholder titled "This feed is no longer available" |
| Stuff good news, DEAD | https://www.stuff.co.nz/rss/good-news, /good-news/rss | 404 / 410 |

### Inferences
- Good news corner default mix: Reasons to be Cheerful + Fix the News + Optimist Daily + Good News Network (+ Goodgoodgood). Use Upworthy sparingly.
- For NZ and AU good news, use a keyword/sentiment classifier over all items (e.g. "rescued", "record low", "breakthrough", "restored", "volunteers"), or a cheap AI classifier on headlines only. The terms caution above applies to Guardian/NYT text.
- Seven Sharp and "The Good Registry" were not tested. Seven Sharp is TVNZ (1News) and has no known separate feed; The Good Registry is a gifting charity, not a news source.

### Gaps
- I didn't find or test any dedicated NZ good-news RSS that works.
- I didn't check whether Positive News would serve its feed to a polite custom user agent if asked.

## Free news APIs: free-tier limits and production-use rules

### Takeaway
None of the commercial news APIs is a good fit. NewsAPI.org's free tier forbids any staging or production use. GNews and NewsData free tiers delay articles by 12 hours and are for non-commercial/testing use. The Guardian Open Platform developer key (500 calls/day, non-commercial) is the only API worth considering, and RSS already covers the Guardian. Recommendation: RSS only, cost NZ$0.

### Cited findings
- NewsAPI.org Developer (free): 100 requests/day, "Articles have a 24 hour delay", CORS only for localhost, and "may be used for development and testing in a development environment only, and cannot be used in a staging or production environment (including internally)". Business tier costs US$449/month — [NewsAPI pricing](https://newsapi.org/pricing) (VERIFIED text).
- GNews free plan: "articles are delayed by 12 hours, limited to the last 30 days, and cut to 250 characters". The terms say that without a paid plan, the "license to use the API is limited to personal, academic, evaluation, and other non-commercial use", and that commercial use requires an active paid subscription — [GNews pricing](https://gnews.io/pricing), [GNews terms](https://gnews.io/terms) (VERIFIED text). The free daily request quota was not extracted.
- NewsData.io Free: "For testing & personal projects", 200 API credits/day, past 48 hours only, "Data delayed by 12 hours" — [NewsData pricing](https://newsdata.io/pricing) (VERIFIED text).
- Currents API: "Free tier with 250 daily requests. No credit card required"; paid plans from US$69/month — [Currents pricing](https://currentsapi.services/en/product/price) (VERIFIED text; free-tier use restrictions not extracted).
- Guardian Open Platform: Developer key is free for non-commercial use, 1 call/second, 500 calls/day — [Guardian Open Platform](https://open-platform.theguardian.com/access/) (VERIFIED).

### Inferences
- A family app hosted publicly is arguably "production", so NewsAPI's free tier is ruled out. GNews/NewsData free tiers allow "personal" use but delay articles by 12 hours, which defeats the 1 to 2 hour refresh goal.
- At 12 fetches/day (2-hourly) across about 60 feeds, that is about 720 small HTTP requests/day. This is trivial load and free, and it needs no API keys.
- Use conditional GET (ETag/If-Modified-Since), a descriptive User-Agent, and a per-feed timeout. This is polite and keeps one failing source from breaking the rest.

### Gaps
- I didn't extract the GNews free daily request count or Currents free-tier terms.

## Risks summary
- Feeds die or go stale silently (SBS main, Guardian Upside, BBC stories, RNZ good-news all still return 200). Add staleness monitoring per feed.
- Bot blocking: Reuters (401), AP, The Australian, news.com.au, Positive News and NPR's legacy URL (403). Don't spoof browser user agents to get around blocks, since that conflicts with "respect terms".
- Full text in feeds (Axios, ProPublica, NPR, Longreads, GNN, Fix the News): the app must truncate to a snippet itself.
- AI use of Guardian/NYT text may breach their terms. Restrict any AI digest to headlines or permitted sources.
- Third-party mirrors (feedx.net AP full-text) republish content without permission. Avoid them.
- Lean ratings differ between raters (MBFC vs UTS 2023 vs AllSides). Show the rating source in the note.
