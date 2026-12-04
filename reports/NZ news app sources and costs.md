# Free feeds can power a private family newsroom

*Research report, step 1 of the build brief. Research date: 5 December 2026 (NZ time). Feeds marked "verified" were fetched live on that date and returned current items.*

**Plain-language summary.** You can build this app for **NZ$0 a month** using only free, public RSS feeds and free official data. No news API needs paying for, and AI is optional: about **NZ$1.50 to $5.50 a month** with a hard prepaid cap. We confirmed working feeds for every section: about 15 NZ mainstream and local outlets, about 25 opinion, Māori and Pacific outlets, 34 starter feeds for technology, science and games, 8 Australian, 15 world, 9 "interesting reads" and 6 good-news sources. Free, keyless official data covers weather, MetService severe weather warnings, civil defence emergency alerts, earthquakes and state highway closures. The catch is not money but **permission and privacy**. Several key NZ outlets say in their terms that their feeds are for personal use, or ban "aggregation": RNZ, The Spinoff, the ODT's owner and TVNZ/1News. So the app should stay a **private, unlisted family app** that shows only headline, short snippet, thumbnail, outlet, time and link, and we should email those outlets to ask permission. Local North Canterbury coverage is thinner than you might hope. Northern Outlook closed in 2025, and North Canterbury News now lives inside the ODT's single feed. Councils publish no feeds, so local water notices and local road closures can only be links. Paywalls can be detected automatically for the NZ Herald and ODT, but not for The Press or The Post. The legal risk for a private, non-commercial headline-and-link app is low. Photos (thumbnails) are the one legal soft spot. For names, avoid **Tūī** (Tui beer, TUI travel) and **Kākā** (an existing NZ news newsletter). **The Good Wire** showed no clashes.

## Risks, ranked by severity

| # | Severity | Risk | Recommended mitigation |
|---|---|---|---|
| 1 | **High** | **A family member relies on the app for an emergency and the alert arrives late or not at all.** Free schedulers can run 10 to 30+ minutes late. Regional civil defence, council water notices, river warnings and local roads have no feed. | Poll the MetService and civil defence alert feeds every 10 to 15 minutes, separately from news. Show alerts word-for-word with "Issued by" and a link, and never reword them with AI. Put a permanent line in the alerts banner: "Not a warning system. Official alerts come by Emergency Mobile Alert." Add a "Local official links" card for each region. |
| 2 | **High** | **Outlet terms forbid aggregation.** RNZ says its feeds "must not be used to aggregate content on other websites". The Spinoff bans aggregating "headlines". Allied Media (ODT, Star, North Canterbury News) bans systematic aggregation. TVNZ bans bots. | Keep the app private: unlisted link shared only with family and friends, marked "noindex", no ads, no money. Email RNZ, The Spinoff and Allied Media for permission. Leave The Spinoff out until it agrees. Keep one on/off switch per outlet in the config so a takedown request takes one change. |
| 3 | **Medium** | **Thumbnails are photographs**, and NZ's fair-dealing defence for news reporting does not cover photographs. | Use only images the feed itself supplies. Load them directly from the publisher's address (no copying to our server), show them small, and use a tidy text/colour fallback otherwise. Never pull images from article pages. |
| 4 | **Medium** | **Paywalled stories slip through.** The Press and The Post (both subscription sites) give no paywall marker in their feeds. | Use automatic rules where they exist: Herald `/premium/` in the link, ODT `PREMIUM` tag, BusinessDesk always paywalled. Label Press/Post items "may need subscription", rank them below free coverage of the same story, and prefer the free version when stories are grouped. |
| 5 | **Medium** | **Feeds die quietly.** Several feeds still answer but have stopped updating (SBS main, Guardian "The Upside", BBC stories, RNZ good news, Herald opinion, ZB opinion, Dicebreaker). Others moved (Stuff, Interest.co.nz). | Store a "last verified" date for each feed. Flag any feed with no new items for 14 days (60 for slow blogs). Skip a failing feed without breaking the rest. |
| 6 | **Medium** | **Local coverage is thin** for Woodend: no community paper feed, no council feeds, and the NZTA data covers state highways only. | Combine the ODT feed filtered to Canterbury pages, RNZ regional filtered by place names, and The Press. Add static links to Waimakariri District Council, Canterbury CDEM, ECan river levels and the NZTA Journeys map. |
| 7 | **Low–medium** | **Lean ratings are contested.** The only third-party NZ ratings (Media Bias/Fact Check) are US-centric, and one of them (Newsroom as right-centre) clashes with NZ perception. Blogs and Māori/Pacific outlets have no independent rating. | Ratings live in the editable config, each with a note naming its basis: "MBFC rating, May 2026" or "editor's assessment". Māori, Pacific and non-political outlets stay "unrated". |
| 8 | **Low–medium** | **Free hosting limits.** GitHub's scheduled jobs can be delayed or dropped, and they switch off after 60 days without activity on public projects. Cloudflare's free tier is too small to fetch 150 feeds at once. | Run the fetch at an odd minute (e.g. :17), commit the data each run so the project stays "active", and show "last updated" in the app. Keep a manual refresh button. |
| 9 | **Low** | **AI costs or terms.** Runaway spend; the Guardian's terms reportedly restrict AI use of its content. | Start without AI. If added later, use prepaid credit with auto-reload off (a true hard cap of about NZ$10), headlines only, and exclude Guardian and NYT text. |
| 10 | **Low** | **Weather data limits.** Open-Meteo's free tier is for non-commercial use only, with limits counted per server address. | No ads or subscriptions, ever. Fetch weather once per town on the server and cache it; MET Norway is the backup. |
| 11 | **Low** | **Name clash.** | Avoid Tūī and Kākā; check the shortlist on the NZ trade mark register (IPONZ) and the app stores before committing. |

## Decisions needed (each with a recommended default)

| # | Question | Recommended default |
|---|---|---|
| 1 | Should the app be private (unlisted link, hidden from search engines) or public? | **Private.** This keeps it closest to "personal use" under outlet terms. There is still no login, as the brief requires. |
| 2 | May I draft permission emails to RNZ, The Spinoff and Allied Media (ODT) for you to send? | **Yes.** Meanwhile include RNZ and ODT (core NZ and local sources) as headline + snippet + link, and leave out The Spinoff until it replies. |
| 3 | How should stories from The Press and The Post be treated when we can't tell if they're paywalled? | **Show them labelled "may need subscription", ranked below free coverage.** The Press is the main Canterbury daily, so hiding it outright would gut local news. |
| 4 | AI or no AI for version 1? | **No AI** (keyword rules, duplicate matching, headline-only digest; NZ$0). Revisit after launch with a NZ$10/month prepaid cap. |
| 5 | Hosting? | **GitHub Actions to fetch feeds + Cloudflare Pages (or GitHub Pages) to serve the app, NZ$0/month.** News fetched hourly; alerts every 15 minutes. |
| 6 | Metered overseas outlets (NYT, Sydney Morning Herald, The Age, The Atlantic, The Economist, Crikey)? | **Leave them out of version 1.** Free outlets (BBC, Guardian, ABC, NPR, Al Jazeera, CBC) already cover the same big stories. |
| 7 | Show lean for blogs on the basis of an "editor's assessment" where no independent rating exists? | **Yes, clearly labelled as such**; Māori, Pacific and non-political outlets stay "unrated". |
| 8 | App name? | **The Good Wire** (no clash found). Second choice **Kererū** or **Korimako / The Bellbird**, after an IPONZ check. |

## Thirty-plus NZ outlets publish working feeds, but their terms disagree

The good news first: nearly every NZ outlet you named still publishes a working RSS feed in December 2026. **RNZ** has around 20 section feeds (national, regional, political, Pacific, Te Manu Korihi and more), all free but **without images** ([RNZ RSS index](https://www.rnz.co.nz/rss)). **1News** has one all-news feed of 100 items with images, but it carries the **full article text**, so the app must throw that away and keep only the short description ([1News feed](https://www.1news.co.nz/arc/outboundfeeds/rss/?outputType=xml)). **Stuff, The Post and The Press** use new Atom feeds at `/rss` with `?section=` variants. Every entry has a large image, but the old Stuff section feeds now return "410 Gone" ([Stuff feed](https://www.stuff.co.nz/rss); [The Press feed](https://www.thepress.co.nz/rss)). The **NZ Herald** publishes section feeds of only 10 items each, so the app should poll several sections ([Herald top stories](https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml)). Newstalk ZB, Newsroom, Interest.co.nz, Farmers Weekly and Rural News also work. Crux and Pacific Media Network have no feed at all. NZ Doctor's robots.txt blocks all general bots, so it is excluded ([NZ Doctor robots.txt](https://www.nzdoctor.co.nz/robots.txt)).

Terms are where the outlets split. The Herald's (old, 2006) feed page says "We encourage the use of NZ Herald RSS feeds as part of a website or weblog", asking only for text attribution and no logos ([NZ Herald RSS page](https://nzherald.co.nz/nz/use-of-nz-herald-rss-feeds-on-your-site-or-weblog/4GEO4V33K7DKKRSLZQLUNACKF4)). At the other end, **RNZ states its feeds "must not be used to aggregate content on other websites"** and are for personal use ([RNZ Terms of Use](https://www.rnz.co.nz/about/legal)). **The Spinoff bans systematically aggregating "articles, headlines"** and building a "content aggregation service" ([Spinoff copyright policy](https://thespinoff.co.nz/copyright-policy)). Allied Media, which owns the ODT and the Star titles, bans automated extraction and systematic aggregation ([Allied Media Platform Terms](https://alliedmedia.co.nz/platform-terms-of-use/)). TVNZ's house rules allow personal, non-commercial use only and ban "automated tools, bots, scrapers" ([TVNZ House Rules](https://corporate.tvnz.co.nz/house-rules)). The terms for Stuff/Masthead, NZME's current site terms and Newsroom could not be read (their pages were script-rendered or rate-limited), so treat them as unknown.

These outlets publish public feeds precisely so that feed readers can display them. A private app read by a handful of family members works like a shared feed reader. That is arguably "personal use"; a public website is not. That is why decision 1 (private) and decision 2 (ask permission) carry most of the legal weight. Overseas outlets are friendlier: the BBC "encourage[s] the use of BBC News feeds as part of a website" with "BBC News" attribution and no logos ([BBC News feeds](https://www.bbc.co.uk/news/10628494)). The NYT allows "personal use in a news reader or as part of a non-commercial blog" ([NYT RSS](https://www.nytimes.com/rss)), and ProPublica republishes under Creative Commons ([ProPublica](https://www.propublica.org/steal-our-stories)). Every outlet reserves the right to ask you to stop, so a one-line "off" switch per outlet is essential.

**Woodend's local news now mostly flows through Dunedin.** Stuff/Masthead closed Northern Outlook in 2025 with eight other community titles ([The Spinoff](https://thespinoff.co.nz/media/01-08-2025/once-newspapers-ruled-aucklands-suburbs-now-theyre-almost-all-gone)), and its domain now redirects to The Press. The North Canterbury News and Christchurch Star web addresses redirect into odt.co.nz under `/canterbury/`. So the single 100-item ODT feed, filtered by those page addresses, is the best local source ([ODT feed](https://www.odt.co.nz/sitemaps/odt/rss)). Add RNZ's regional feed, filtered for Woodend, Rangiora, Kaiapoi, Waimakariri, Hurunui and Christchurch ([RNZ regional](https://www.rnz.co.nz/rss/regional.xml)), plus The Press. Waimakariri District Council posts news on its website but has no feed ([Waimakariri news](https://www.waimakariri.govt.nz/council/news-and-information)), so it becomes a link, not a source.

## Paywalls are detectable for the Herald and ODT, invisible for The Press

Two NZ outlets mix paid and free stories in the same feed but mark them reliably. **NZ Herald Premium stories always contain `/premium/` in the link** (6 of 10 top stories on the test day), and the Herald's own robots.txt blocks those pages to bots ([Herald robots.txt](https://www.nzherald.co.nz/robots.txt)). **Every ODT item carries a tag reading `FREE` or `PREMIUM`.** On the test day 55 of 100 items were PREMIUM, so more than half the ODT feed will be hidden or swapped for a free version ([ODT feed](https://www.odt.co.nz/sitemaps/odt/rss)). Herald feeds also carry businessdesk.co.nz links; BusinessDesk is mostly paywalled and its own feed has no marker, so the whole domain should be treated as paywalled ([BusinessDesk feed](https://www.businessdesk.co.nz/arc/outboundfeeds/rss/latest/?outputType=xml)).

The Press and The Post became subscription sites in April 2023, while stuff.co.nz stayed free ([RNZ Mediawatch](https://www.rnz.co.nz/news/mediawatch/549062/stuff-takes-paywall-plunge)). Their feeds contain **no category, premium flag or subscriber marker**, so the app cannot tell a free Press story from a locked one. The "group duplicate coverage" feature is the practical answer. When The Press and a free outlet cover the same story, show the free one first. When only The Press has it, show it labelled "may need subscription" (decision 3). Substack newsletters (The Kākā, Fix the News, Democracy Project) mix paid previews into free feeds with no reliable flag. Mark them "partly paywalled" and treat very short items or "subscribe" wording as paid. Overseas, the Economist (hard paywall) and NYT, SMH, The Age, The Atlantic, MIT Technology Review, Wired, Scientific American and New Scientist (metered) carry no per-item marker either. MIT Technology Review, for example, gives non-subscribers three free articles a month ([MIT TR help](https://cdn.technologyreview.com/help)). The simplest rule consistent with the brief is to leave these outlets out of version 1.

## Official alerts and weather are free, open and machine-readable

Every alert need has a free, keyless official feed. **MetService's public severe-weather feed** (`https://alerts.metservice.com/cap/atom`) is licensed **Creative Commons BY 4.0**. Each warning carries its colour (Yellow/Orange/Red), times, instructions and a map polygon of the affected area ([MetService CAP feed](https://alerts.metservice.com/cap/rss)). On the test day it held an Orange strong-wind warning for "the Canterbury Plains north of Christchurch", which covers Woodend ([MetService CAP Atom](https://alerts.metservice.com/cap/atom)). The **national Emergency Mobile Alert feed** carries every life-safety alert from NEMA, civil defence groups, Police, Health, MPI and Fire and Emergency, including tsunami warnings. It exists so other systems can pass alerts on ([NEMA CAP announcement](https://civildefence.govt.nz/about/news-and-events/news-and-events/cap-feed-for-emergency-mobile-alert-is-now-live); [CAP-NZ feed table](https://www.civildefence.govt.nz/cdem-sector/common-alerting-protocol/)). Matching alerts to the user's town should use those map polygons, not place names, because "Canterbury Plains north of Christchurch" doesn't map neatly onto a district. Each town in the region picker therefore needs a latitude and longitude.

**Weather comes free from Open-Meteo** (no key, CC BY 4.0, up to 10,000 calls a day). It is restricted to non-commercial sites "without ads or subscriptions", and its limits are counted per server address ([Open-Meteo Terms](https://open-meteo.com/en/terms)). **MET Norway** is the backup. It is also free and CC BY 4.0, but strict: it requires an identifying app name and contact, caching, and coordinates of at most 4 decimals, and it permanently bans abusers ([MET Norway Terms](https://api.met.no/doc/TermsOfService)). MetService's own point-forecast API has a free tier for personal use only, with an unclear allowance, so it isn't worth it ([MetService Point Forecast API](https://data.metservice.com/product/point-forecast-api)). GeoNet supplies earthquakes and volcano alert levels under CC BY 3.0 NZ ([GeoNet policy](https://www.geonet.org.nz/policy)).

**State highway events** come from NZTA's free traffic service, with no account needed, filtered to Canterbury (region 11) or by distance from the user's town ([NZTA use our data](https://nzta.govt.nz/traffic-and-travel-information/use-our-data)). The terms page itself sits behind bot protection and could not be read. **You will need to open the [NZTA terms of use](https://www.nzta.govt.nz/traffic-and-travel-information/use-our-data/terms-of-use/) in a browser before launch.** The gaps are all regional. Canterbury CDEM, Waimakariri and Christchurch councils, ECan flood warnings and Fire and Emergency fire danger publish no feeds, and boil-water notices go to council websites first ([Taumata Arowai](https://www.taumataarowai.govt.nz/for-communities/emergencies/drinking-water-notices)). Scraping those sites would breach the brief's "respect terms" rule, and several block scripts outright. So they become a static links card. That is also why the app must say plainly that it is not a warning system (Risk 1).

## Lean ratings exist for mainstream outlets only

**Media Bias/Fact Check (MBFC) is the only major rater covering NZ.** It rates RNZ "Least Biased" ([MBFC RNZ](https://mediabiasfactcheck.com/rnz-radio-new-zealand-bias/)) and the NZ Herald "Least Biased" but very slightly right in story selection ([MBFC Herald](https://mediabiasfactcheck.com/new-zealand-herald/)). Stuff and 1News are "Left-Center" ([MBFC Stuff](https://mediabiasfactcheck.com/stuff/); [MBFC 1News](https://mediabiasfactcheck.com/1news-new-zealand/)), as is The Spinoff ([MBFC Spinoff](https://mediabiasfactcheck.com/the-spinoff-bias/)). Newstalk ZB is "Right-Center" ([MBFC ZB](https://mediabiasfactcheck.com/newstalk-zb-bias/)). MBFC also rates **Newsroom "Right-Center"** ([MBFC Newsroom](https://mediabiasfactcheck.com/newsroom-new-zealand-bias)), which runs against common NZ perception. This report proposes "centre" for Newsroom, with the MBFC rating shown in the note. MBFC's scoring is proprietary, and use beyond fair use needs permission ([MBFC Fair Use Policy](https://mediabiasfactcheck.com/fair-use-policy)). The app can therefore *cite* a rating with a link, but should not bulk-import MBFC data. AllSides ratings are free for non-commercial use under CC BY-NC 4.0 ([AllSides guidelines](https://www.allsides.com/content/normal/guidelines-using-allsidestm-trademarks)), but AllSides covers no NZ outlets. Ad Fontes charts are copyrighted and paid ([Ad Fontes](https://adfontesmedia.com/copyright-and-usage-info/)). AUT's 2026 Trust in News study measures **trust, not lean**: general trust rose to 37%, and 78% of New Zealanders avoid news to some degree ([1News](https://www.1news.co.nz/2026/04/15/trust-in-nz-news-edges-up-but-nearly-four-in-five-still-avoid-it-survey/)). That avoidance figure supports your calm-mode and good-news features.

For blogs, the evidence is self-description or common public knowledge. The Daily Blog calls itself "Aotearoa's largest collective of left-wing political commentators" ([Daily Blog about](https://thedailyblog.co.nz/about/)). Kiwiblog is David Farrar's personal blog ([Kiwiblog about](https://www.kiwiblog.co.nz/about)). Ratings resting on general knowledge (The Platform, The Standard, No Right Turn, Point of Order, The Kākā, Graham Adams and others) should carry an "editor's assessment" note so family members can see it is a judgement call. Available feeds give a reasonably balanced Opinion section: left (Daily Blog, Standard, No Right Turn, Kākā, Rashbrooke), right (Kiwiblog, Platform, Point of Order, Graham Adams, ZB) and centre (Newsroom, Democracy Project, Croaking Cassandra, The Conversation). Lean is a poor fit for Māori and Pacific public media (Te Ao Māori News, Waatea, E-Tangata, Tagata Pasifika, Kaniva Tonga), so they stay "unrated" with a descriptive note. For Australia, MBFC rates ABC, SBS and the SMH "Left-Center" and The Australian "Right-Center" ([MBFC ABC](https://mediabiasfactcheck.com/abc-news-australia); [MBFC The Australian](https://mediabiasfactcheck.com/the-australian/)). AllSides rates the BBC, AP and Reuters "Center" ([AllSides BBC](https://www.allsides.com/news-source/bbc-news-media-bias)). A 2023 UTS study scored Australian outlets quite differently, which shows that ratings depend on method ([UTS](https://www.uts.edu.au/news/2023/03/news-ratings-are)).

## Copyright risk is low, and news bargaining laws don't apply

**Headlines and links carry very little risk.** Australia's Federal Court found no copyright in the newspaper headlines at issue in *Fairfax v Reed* ([Federal Court judgment](https://www.judgments.fedcourt.gov.au/judgments/Judgments/fca/single/2010/2010fca0984)). The UK's *Meltwater* case went the other way for commercial media monitoring ([Bill Bennett](https://billbennett.co.nz/copyright-newspaper-headlines)), and **no NZ court has ruled on news aggregation at all**. Short snippets taken from the publisher's own feed description are low risk, kept to about one or two sentences (under 200 characters) and always attributed. The one real soft spot is images: under section 42 of the Copyright Act 1994, **the fair-dealing defence for reporting current events does not cover photographs** ([Copyright Licensing NZ](https://support.copyright.co.nz/portal/en/kb/articles/fair-dealing-5pzi9g)). That is why the app should display only the images publishers put in their own feeds, loaded straight from the publisher's server. Whether that "hotlinking" counts as communicating the work in NZ law is untested.

News bargaining laws are irrelevant to this app. NZ's Fair Digital News Bargaining Bill was **put on hold in December 2024**, and the minister's office said in July 2026 that "No decisions have been made" ([Newswire](https://newswire.co.nz/2026/07/government-revives-plan-google-meta-pay-new-zealand-news/)). One September 2026 opinion piece claims it was revived, but no official source confirms this ([Goodoil](https://goodoil.news/bending-the-knee/)). Either way, it targets large platforms designated by a minister. Australia's News Bargaining Incentive passed in August 2026 but applies only to platforms earning over **A$250 million** a year in Australian digital advertising ([ATO](https://www.ato.gov.au/about-ato/new-legislation/in-detail/businesses/news-bargaining-incentive)). On privacy, preferences stored only on each device are never collected by the app. The remaining personal data is the hosting provider's access logs, which is background knowledge, not checked this session.

## Hosting costs nothing; AI costs less than a coffee

**The recommended setup costs NZ$0 a month.** GitHub Actions fetches the feeds on a schedule and writes the results as a data file, and Cloudflare Pages or GitHub Pages serves the app. GitHub's scheduled jobs are free and unlimited on public projects, and 2,000 minutes a month are free on private ones ([GitHub billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)). An hourly fetch of one to two minutes uses 720 to 1,440 minutes a month. The trade-offs are documented: scheduled runs "can be delayed during periods of high loads", "some queued jobs may be dropped", and public projects' schedules switch off after 60 days without activity ([GitHub docs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows)). A 15-minute alert check would cost about 2,900 billed minutes a month on its own, which exceeds the private allowance. The project should therefore be **public**: the source list is not sensitive, and family preferences never leave their devices. Cloudflare Workers' free plan allows only 50 outside requests and 10 milliseconds of processing per run ([Cloudflare limits](https://developers.cloudflare.com/workers/platform/limits/)). That is too tight for 150 feeds, although the paid plan (historically about US$5, roughly NZ$9.30, unverified) would be comfortable. Vercel's free cron runs only once a day ([Vercel](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing)), so it fails the brief. Netlify's free plan pauses the site when credits run out ([Netlify](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/)). A Raspberry Pi 5 at home costs **NZ$108 to $309 upfront** ([PB Tech](https://www.pbtech.co.nz/product/SEVRBP0855/Raspberry-Pi-5-4GB-Entry-Level-Starter-Kit-Pack-Wh)). Power at about 39 c/kWh ([Canstar](https://www.canstar.co.nz/energy/average-electricity-costs-per-kwh/)) adds roughly **NZ$1 to $2 a month**, but you become the only maintainer through power and internet cuts. A Hetzner server now costs €5.99 a month, about NZ$12 to $14 (unverified conversion), after 2026 price rises ([Hetzner](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/)).

**Commercial news APIs are not needed and mostly not allowed.** NewsAPI's free tier "cannot be used in a staging or production environment" ([NewsAPI pricing](https://newsapi.org/pricing)). GNews and NewsData delay free articles by 12 hours ([GNews](https://gnews.io/pricing); [NewsData](https://newsdata.io/pricing)), which defeats hourly updates. RSS does the job for free.

AI is optional. The estimate assumes 90,000 headline classifications plus 30 morning digests a month (about 13.7 million input and 1.8 million output tokens). At the exchange rate of **NZ$1.8586 per US$** ([Wise](https://wise.com/gb/currency-converter/usd-to-nzd-rate)), the cheapest small models cost:

| Model | Price per million tokens (US$, in/out) | Standard NZ$/month | Batch (half price) NZ$/month |
|---|---|---|---|
| GPT-5-nano | $0.05 / $0.40 | $2.62 | **$1.31** |
| Gemini 2.5 Flash-Lite | $0.10 / $0.40 | $3.88 | **$1.94** |
| Claude Haiku 5.5 | $0.10 / $0.50 | $4.22 (about $5.49 allowing for a ~30% larger token count) | **$2.11 to $2.75** |
| Claude Haiku 4.5 (for comparison) | $1.00 / $5.00 | $42.19 | $21.10 |

Prices are from [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing) and [Google](https://aistudio.google.com/docs/pricing). Other recent snapshots put the rate nearer NZ$1.72 per US$, so these NZ$ figures are slightly high, and card foreign-transaction fees are not included. **Hard caps exist.** OpenAI rejects requests once a project's spend limit is reached ([OpenAI spend limits](https://developers.openai.com/api/docs/guides/spend-limits)), and Anthropic supports organisation spend limits ([Anthropic](https://platform.claude.com/docs/en/api/organization/spend_limits)). Google's ordinary budgets only send alerts; a separate, experimental Gemini spend cap actually stops calls ([Google Cloud](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)). The simplest true cap is **about NZ$10 of prepaid credit with auto-reload switched off**. Google's free tier uses your data to improve its products ([Google AI pricing](https://aistudio.google.com/docs/pricing)), which matters little for public headlines. The non-AI route covers version 1 at NZ$0: keyword rules for sections, word-overlap matching for duplicates, and a sentiment word list plus good-news outlets for the good-news slider.

## Name clashes rule out Tūī and Kākā

**Tūī** collides with DB Breweries' Tui beer, owned by Heineken, which protects its marks ([Wikipedia: DB Breweries](https://en.wikipedia.org/wiki/DB_Breweries)), and with the TUI travel group. **The Kākā** is Bernard Hickey's active NZ politics newsletter, a direct clash in news ([The Kākā](https://thekaka.substack.com/p/welcoming-cathrine-dyer-to-the-kaka)). **Southerly** is already an App Store weather app ([App Store](https://apps.apple.com/ca/app/southerly/id6778263689)) and an Australian literary journal ([Wikipedia](https://en.wikipedia.org/wiki/Southerly)). **Daylight** is an NZ studio that builds news products, including for Pacific Media Network ([LinkedIn](https://nz.linkedin.com/company/daylight-nz)). **The Good Wire** turned up no app, trade mark or media brand. Of the alternatives, **Kererū** showed no news-app clash, and **Korimako / The Bellbird** suits a dawn digest but was not checked. Nor'wester is very Canterbury but widely used by local businesses (unverified). No IPONZ, Google Play or domain searches were done. None are needed for a private app on a free `pages.dev` address, but they should be run before anything goes public.

## Conclusion

The research shifts the main question from "what will it cost?" to "who is it for?". Money is a non-issue: the whole system, including optional AI, fits under NZ$10 a month, and probably NZ$0. What decides the legal and ethical footing is whether the app stays a private shared reader. That single choice turns the RNZ, Spinoff and ODT terms from likely breaches into defensible personal use, keeps Open-Meteo and BoardGameGeek free, and makes the news bargaining laws irrelevant. The second insight is that, for Woodend, safety and local news are where free feeds run out. The app can be excellent for national, world and interest news and good at severe weather. It cannot replace Emergency Mobile Alerts or the council's Facebook page, and it should say so honestly instead of implying coverage it doesn't have.

---

# Appendices: source lists for the config file

Conventions for every table: **Region** = NZ / NZ-Canterbury / AU / World / Global. **Paywall** = free / mixed (per-item) / metered / hard / partial (Substack). **Lean** = proposed editable default (left / centre / right / unrated), with its basis. **Img** = whether the feed carries a usable image. All URLs were fetched live on 5 Dec 2026 unless marked otherwise. Store the final URL after any redirect.

## Appendix A. NZ mainstream, regional and local

| Outlet | Feed URL | Region | Type | Paywall | Lean (basis) | Img | Notes |
|---|---|---|---|---|---|---|---|
| RNZ National | https://www.rnz.co.nz/rss/national.xml | NZ | mainstream | free | centre (MBFC Least Biased) | no | Terms: personal use, "must not be used to aggregate". Ask permission. Crawl-delay 7 s |
| RNZ News (top) | https://www.rnz.co.nz/rss/news.xml | NZ | mainstream | free | centre | no | |
| RNZ Regional | https://www.rnz.co.nz/rss/regional.xml | NZ-Canterbury (filter) | mainstream | free | centre | no | Filter on Woodend/Rangiora/Kaiapoi/Waimakariri/Hurunui/Christchurch/Canterbury |
| RNZ Political | https://www.rnz.co.nz/rss/political.xml | NZ | mainstream | free | centre | no | |
| RNZ Business / Country / Health / World / In Depth / Sport | https://www.rnz.co.nz/rss/business.xml (likewise country, health, world, in-depth, sport) | NZ / World | mainstream | free | centre | no | `ldr.xml` and `canterbury.xml` empty or stale |
| 1News (TVNZ) | https://www.1news.co.nz/arc/outboundfeeds/rss/?outputType=xml | NZ | mainstream | free | centre-left → left bucket (MBFC Left-Center) | yes | Full text in feed: discard it. TVNZ bans bots. No section feeds |
| Stuff | https://www.stuff.co.nz/rss ; https://www.stuff.co.nz/rss?section=/nz-news ; https://www.stuff.co.nz/rss?section=/world-news | NZ | mainstream | free | centre-left (MBFC Left-Center) | yes | Terms unread. Old `/national/rss` is 410 |
| The Press | https://www.thepress.co.nz/rss ; https://www.thepress.co.nz/rss?section=/nz-news | NZ-Canterbury | regional | mixed, **undetectable** | centre-left (Stuff group) | yes | Label "may need subscription". `?section=/canterbury` returns 500 |
| The Post | https://www.thepost.co.nz/rss | NZ (Wellington) | regional | mixed, undetectable | centre-left (Stuff group) | yes | As The Press |
| NZ Herald top | https://www.nzherald.co.nz/arc/outboundfeeds/rss/curated/78/?outputType=xml | NZ | mainstream | mixed: `/premium/` in link | centre (MBFC Least Biased) | yes | Only 10 items per feed. Snippet presence conflicted between checks; verify |
| NZ Herald NZ / Business / World / Technology | https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/nz/?outputType=xml (likewise business, world, technology) | NZ / World | mainstream | mixed | centre | yes | Opinion section feed is stale (2024): pick out opinion by `/opinion/` in the link |
| Newstalk ZB | https://www.newstalkzb.co.nz/news/rss ; https://www.newstalkzb.co.nz/rssfeed | NZ | mainstream (talk radio) | free | right (MBFC Right-Center) | yes | `/opinion/rss` stale since Aug 2026 |
| Otago Daily Times (incl. North Canterbury News, Christchurch Star) | https://www.odt.co.nz/sitemaps/odt/rss | NZ / NZ-Canterbury | regional | mixed: `<atex:premiumType>` FREE/PREMIUM | unrated (AUT: 2nd most trusted brand) | yes | Filter `/canterbury/north-canterbury/`, `/canterbury/christchurch/`, `/canterbury/selwyn/`. Allied terms ban aggregation: ask permission |
| Newsroom | https://newsroom.co.nz/feed/ | NZ | independent | free | centre (self-described independent; MBFC says Right-Center) | yes | Terms unread (429) |
| Interest.co.nz | https://www.interest.co.nz/rss | NZ | business | free (mostly) | unrated | no | `/rss.xml` is 410 |
| Farmers Weekly | https://www.farmersweekly.co.nz/feed/ | NZ | rural | free | unrated | yes | Crawl-delay 5 s |
| Rural News | https://feeds.feedburner.com/RuralNews | NZ | rural | free | unrated | yes | FeedBurner could shut down. DairyNews: https://feeds.feedburner.com/DairyNewsNZ |
| Greymouth Star | https://www.greystar.co.nz/feed/ | NZ (West Coast) | regional | free | unrated | no | Kaikōura Star domain shows Greymouth branding; no Kaikōura feed |

## Appendix B. Opinion, independent, Māori and Pacific

| Outlet | Feed URL | Region | Type | Paywall | Lean (basis) | Img | Notes |
|---|---|---|---|---|---|---|---|
| The Spinoff | https://thespinoff.co.nz/api/rss | NZ | independent | free | left (MBFC Left-Center) | no (full text in feed) | **Exclude until permission**: terms ban aggregating headlines. `/feed` is 404 |
| Newsroom Opinion | https://newsroom.co.nz/category/opinion/feed/ | NZ | opinion | free | centre | no |
| Pundit | https://www.pundit.co.nz/content?format=rss | NZ | opinion | free | unrated (multi-author) | yes |
| The Daily Blog | https://thedailyblog.co.nz/feed/ | NZ | opinion blog | free | left (self-described) | no |
| The Standard | https://thestandard.nz/feed/ | NZ | opinion blog | free | left (editor's assessment) | yes |
| No Right Turn | https://norightturn.blogspot.com/feeds/posts/default | NZ | opinion blog | free | left (editor's assessment) | no (full text: truncate) |
| The Kākā (Bernard Hickey) | https://thekaka.substack.com/feed | NZ | newsletter | partial | left (editor's assessment) | yes |
| Max Rashbrooke | https://maxrashbrooke.substack.com/feed | NZ | newsletter | partial | left (editor's assessment) | yes |
| Kiwiblog | https://www.kiwiblog.co.nz/feed | NZ | opinion blog | free | right (David Farrar's blog) | some |
| The Platform | https://www.theplatform.kiwi/feed | NZ | opinion | free | right (editor's assessment) | yes |
| Point of Order | https://pointofordernz.wordpress.com/feed/ | NZ | opinion blog | free | right (editor's assessment) | ? | Not pointoforder.com (US site) |
| Graham Adams | https://grahamadams.substack.com/feed | NZ | newsletter | partial | right (editor's assessment) | yes |
| Democracy Project (Bryce Edwards) | https://www.democracyproject.org.nz/feed | NZ | opinion | mostly free | centre (editor's assessment) | yes | Old democracyproject.nz feed stale |
| Croaking Cassandra (Michael Reddell) | https://croakingcassandra.com/feed/ | NZ | economics blog | free | centre (editor's assessment) | yes |
| The Conversation NZ | https://theconversation.com/nz/articles.atom | NZ | academic | free (CC BY-ND) | centre (MBFC Least Biased) | no |
| BusinessDesk | https://www.businessdesk.co.nz/arc/outboundfeeds/rss/latest/?outputType=xml | NZ | business | **hard** (treat whole domain as paywalled) | centre / unrated | yes |
| Te Ao Māori News | https://www.teaonews.co.nz/arc/outboundfeeds/rss/?outputType=xml | NZ | Māori | free | unrated (Māori public media) | yes | Unadvertised feed; may change |
| Waatea News | https://waateanews.com/feed/ | NZ | Māori | free | unrated | yes |
| RNZ Te Manu Korihi | https://www.rnz.co.nz/rss/te-manu-korihi.xml | NZ | Māori | free | centre (RNZ) | no |
| E-Tangata | https://e-tangata.co.nz/feed/ | NZ | Māori/Pacific | free | unrated | yes |
| RNZ Pacific | https://www.rnz.co.nz/rss/pacific.xml | NZ/Pacific | Pacific | free | centre (RNZ) | no |
| Tagata Pasifika (TP+) | https://tpplus.co.nz/feed/ | NZ/Pacific | Pacific | free | unrated | yes |
| Kaniva Tonga | https://kanivatonga.co.nz/feed/ | NZ/Pacific | Pacific | free | unrated | no | Small (4 items) |

Not usable: Bassett Brash & Hide (bot challenge, 403), Taxpayers' Union (no feed; would be labelled "advocacy group"), PMN News (no feed), Chris Trotter's Bowalley Road (inactive since Dec 2025), NZ Herald and ZB opinion feeds (stale).

## Appendix C. Interests: technology, science and games (34-feed starter set)

All are free, with images unless noted. "Cap" means take at most 5 to 10 items per fetch.

| Topic | Outlet | Feed URL | Region | Notes |
|---|---|---|---|---|
| AI/robotics | Ars Technica AI | https://arstechnica.com/ai/feed/ | Global | |
| AI/robotics | IEEE Spectrum AI | https://spectrum.ieee.org/feeds/topic/artificial-intelligence.rss | Global | |
| AI/robotics | IEEE Spectrum Robotics | https://spectrum.ieee.org/feeds/topic/robotics.rss | Global | |
| AI/robotics | The Robot Report | https://www.therobotreport.com/feed/ | Global | |
| AI/robotics | TechXplore Robotics | https://techxplore.com/rss-feed/robotics-news/ | Global | |
| Tech (NZ) | NZ Herald Technology | https://www.nzherald.co.nz/arc/outboundfeeds/rss/section/technology/?outputType=xml&_website=nzh | NZ | Filter `/premium/` |
| Tech (NZ) | itbrief.co.nz | https://itbrief.co.nz/feed | NZ | Cap (~24/day); no images |
| Tech (NZ) | Reseller News | https://www.reseller.co.nz/feed/ | NZ | |
| Tech | Ars Technica | https://feeds.arstechnica.com/arstechnica/index | Global | Cap |
| Tech | The Verge | https://www.theverge.com/rss/index.xml | Global | Cap |
| Maker | Hackaday | https://hackaday.com/blog/feed/ | Global | |
| Maker | Raspberry Pi news | https://www.raspberrypi.com/news/feed/ | Global | |
| Maker | CNX Software | https://www.cnx-software.com/feed/ | Global | |
| 3D printing | 3DPrint.com | https://3dprint.com/feed/ | Global | |
| Maker | Arduino blog | https://blog.arduino.cc/feed/ | Global | |
| Space | NASA news releases | https://www.nasa.gov/news-release/feed/ | Global | |
| Space | ESA latest | https://www.esa.int/rss/latest-news-homepage.rss | Global | Test TLS on the host |
| Space (NZ) | Rocket Lab | https://rocketlabcorp.com/updates/rss/ | NZ link | |
| Space | Universe Today | https://www.universetoday.com/rss.xml | Global | |
| Physics | Quanta Magazine | https://www.quantamagazine.org/feed/ | Global | |
| Physics | Physics World | https://physicsworld.com/feed/ | Global | |
| Science (NZ) | Science Media Centre NZ | https://www.sciencemediacentre.co.nz/feed/ | NZ | No images |
| Science | ScienceAlert | https://www.sciencealert.com/feed | Global | |
| Health | The Conversation NZ Health | https://theconversation.com/nz/health/articles.atom | NZ | No images |
| Health | Medical Xpress | https://medicalxpress.com/rss-feed/ | Global | Cap (~139/day) |
| Games | Rock Paper Shotgun | https://www.rockpapershotgun.com/feed | Global | |
| Games | Eurogamer | https://www.eurogamer.net/feed | Global | |
| Games | Nintendo Life | https://www.nintendolife.com/feeds/latest | Global | |
| Games (AU) | Press Start | https://press-start.com.au/feed/ | AU | |
| Indie | itch.io featured | https://itch.io/feed/featured.xml | Global | |
| Indie | Indie Games Plus | https://indiegamesplus.com/feed | Global | |
| Board games | Shut Up & Sit Down | https://www.shutupandsitdown.com/feed/ | Global | |
| Board games | BoardGameGeek News | https://boardgamegeek.com/rss/blog/1 | Global | Use RSS, not the XML API (token and logo rules) |
| Board games | Board Game Wire | https://boardgamewire.com/index.php/feed/ | Global | |

Optional extras (verified): Push Square, Pure Xbox, VGC, GamesIndustry.biz, Game Developer, Ars Gaming, Grinding Gear Games (https://www.pathofexile.com/news/rss, Auckland studio), Meeple Mountain, Board Game Quest, Tabletop Gaming, Dice Tower, Make:, Prusa, Tom's Hardware, Space.com, Phys.org, NIWA (https://niwa.co.nz/rss.xml), Techday, Engadget, The Register, Hacker News best, STAT (filter STAT+). **Paywalled/metered, leave out:** MIT Technology Review, Wired, New Scientist, Scientific American, SpaceNews. **Dead or blocked:** RNZ tech/science (stale since 2011), Stuff tech (410), Dicebreaker (frozen since May 2024), All3DP, Fabbaloo, VentureBeat, MobiHealthNews, Fierce Biotech (block automated readers). No NZ games-industry feed exists.

## Appendix D. Australia

| Outlet | Feed URL | Paywall | Lean (basis) | Img | Notes |
|---|---|---|---|---|---|
| ABC News top stories | https://www.abc.net.au/news/feed/2942460/rss.xml | free | centre-left (MBFC Left-Center) | yes | Terms unread (403) |
| ABC Just In | https://www.abc.net.au/news/feed/51120/rss.xml | free | centre-left | yes |
| SBS latest | https://www.sbs.com.au/news/topic/latest/feed | free | centre-left (MBFC Left-Center) | yes | Main `/news/feed` stale since Aug 2026 |
| SBS Australia | https://www.sbs.com.au/news/topic/australia/feed | free | centre-left | yes |
| Guardian Australia | https://www.theguardian.com/australia-news/rss | free | left/centre-left (rating not retrieved) | yes | No AI use of text |
| The Conversation AU | https://theconversation.com/au/articles.atom | free | centre / unrated | no |
| 7News | https://7news.com.au/feed | free | centre-right (rating not retrieved) | yes |
| SMH / The Age (optional) | https://www.smh.com.au/rss/feed.xml ; https://www.theage.com.au/rss/feed.xml | metered | centre-left (MBFC Left-Center) | yes |
| Crikey (optional) | https://www.crikey.com.au/feed/ | mixed (mostly subscriber) | unrated | yes |

No usable feed: news.com.au (HTML/403), The Australian (403, hard paywall), The New Daily, 9News (404).

## Appendix E. World and interesting reads

| Outlet | Feed URL | Paywall | Lean (basis) | Img | Notes |
|---|---|---|---|---|---|
| BBC News top | https://feeds.bbci.co.uk/news/rss.xml | free | centre (AllSides Center) | yes | Attribution "BBC News", no logos |
| BBC World | https://feeds.bbci.co.uk/news/world/rss.xml | free | centre | yes |
| Guardian World | https://www.theguardian.com/world/rss | free | left/centre-left (not retrieved) | yes |
| Al Jazeera | https://www.aljazeera.com/xml/rss/all.xml | free | unrated | no |
| NPR | https://feeds.npr.org/1001/rss.xml | free | centre-left (not retrieved) | yes |
| Deutsche Welle | https://rss.dw.com/rdf/rss-en-all | free | unrated | no | Strip `?maca=` tracking |
| France 24 | https://www.france24.com/en/rss | free | unrated | yes |
| CBC World | https://www.cbc.ca/webfeed/rss/rss-world | free | centre-left (not retrieved) | yes |
| Axios | https://api.axios.com/feed/ | free | unrated | yes | Full text in feed: truncate |
| Vox | https://www.vox.com/rss/index.xml | free | left (not retrieved) | yes |
| ProPublica | https://www.propublica.org/feeds/propublica/main | free (CC) | unrated | yes |
| NYT World (optional) | https://rss.nytimes.com/services/xml/rss/nyt/World.xml | metered | centre-left (not retrieved) | yes |
| The Atlantic / Economist (optional) | https://www.theatlantic.com/feed/all/ ; https://www.economist.com/latest/rss.xml | metered / hard | unrated | Atlantic yes / Economist no |
| Aeon / Psyche | https://aeon.co/feed.rss ; https://psyche.co/feed.rss | free | unrated | yes |
| Atlas Obscura | https://www.atlasobscura.com/feeds/latest | free | unrated | yes |
| Smithsonian | https://www.smithsonianmag.com/rss/latest_articles/ | free | unrated | yes |
| Big Think / Nautilus | https://bigthink.com/feed/ ; https://nautil.us/feed/ | free | unrated | yes |
| Longreads / Kottke | https://longreads.com/feed/ ; https://feeds.kottke.org/main | free | unrated | yes / rarely |
| The Conversation global | https://theconversation.com/global/articles.atom | free | centre | no |

Not available: Reuters (no public RSS since 2020, 401), AP (403). Do not use third-party mirrors that republish full text.

## Appendix F. Good news

| Source | Feed URL | Paywall | Notes |
|---|---|---|---|
| Reasons to be Cheerful | https://reasonstobecheerful.world/feed/ | free | |
| Fix the News | https://substack.fixthenews.com/feed | partial | Substack |
| The Optimist Daily | https://www.optimistdaily.com/feed/ | free | |
| Good News Network | https://www.goodnewsnetwork.org/feed/ | free | Slower; truncate long descriptions; no images |
| Goodgoodgood | https://www.goodgoodgood.co/articles/rss.xml | free | |
| Upworthy | https://www.upworthy.com/feed/ | free | Viral or celebrity lean: down-weight |

Dead or blocked: Positive News (403), Guardian "The Upside" (stale since 2024), BBC stories (stale since 2022), RNZ good-news ("no longer available"), Stuff good news (410). NZ good news has to come from tagging items in the ordinary NZ feeds.

## Appendix G. Official alerts, weather and hazards

| Need | Source and URL | Licence / terms | Notes |
|---|---|---|---|
| Weather | Open-Meteo: https://api.open-meteo.com/v1/forecast?latitude=-43.32&longitude=172.66&... | CC BY 4.0; free non-commercial only; 10k calls/day | Cache once per town |
| Weather backup | MET Norway: https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-43.32&lon=172.66 | CC BY 4.0; identifying app name and contact required; at most 4 decimals | |
| Severe weather | MetService CAP: https://alerts.metservice.com/cap/atom (and /cap/rss) | CC BY 4.0 | Match polygons to the town; old publicData URL is dead |
| Civil defence / tsunami / all EMAs | NEMA: https://alerthub.civildefence.govt.nz/atom/pwp (and /rss/pwp) | No licence line; built for redistribution | Filter `status=Actual`, `scope=Public` |
| Earthquakes | GeoNet: https://api.geonet.org.nz/quake?MMI=3 | CC BY 3.0 NZ | |
| Volcanoes | GeoNet: https://api.geonet.org.nz/volcano/val | CC BY 3.0 NZ | |
| State highways | NZTA: https://trafficnz.info/service/traffic/rest/4/events/all/10 | NZTA Traffic and Travel terms (**read before launch**) | Canterbury = region id 11. Journeys `delays.json` is undocumented |
| Police news | https://www.police.govt.nz/rss/news | No licence line | Filter "Location:" field |
| No feed (links card only) | Canterbury CDEM, Waimakariri DC, Christchurch CC (blocks scripts), ECan river levels (https://www.ecan.govt.nz/data/riverflow/), FENZ fire danger, boil-water notices | – | Do not scrape |

Footer attribution: "Weather: Open-Meteo.com (CC BY 4.0) · Warnings © MetService (CC BY 4.0) · Quakes/volcanoes: GeoNet (CC BY 3.0 NZ) · Traffic: NZTA Waka Kotahi · Emergency alerts: NEMA".

## Appendix H. Paywall detection rules for the config

| Rule | Applies to | Action |
|---|---|---|
| Link contains `/premium/` | NZ Herald (all sections) | paywalled → swap for free coverage or hide |
| `<atex:premiumType>PREMIUM</atex:premiumType>` | ODT | paywalled → swap or hide |
| Domain `businessdesk.co.nz` | anywhere | always paywalled |
| Outlet flag `mixed-unknown` | The Press, The Post | label "may need subscription", rank below free coverage |
| Outlet flag `partial` | Substack (Kākā, Rashbrooke, Adams, Fix the News, Democracy Project), Crikey | treat very short content or "subscribe" text as paid |
| Outlet flag `metered` / `hard` | NYT, SMH, Age, Atlantic, Economist, MIT TR, Wired, New Scientist, SciAm, SpaceNews | excluded in v1 |
| STAT+ in URL or category | STAT (optional extra) | paywalled; verify at build |

## Appendix I. Fetching rules that keep the app polite

Use an honest, descriptive User-Agent with a generic project contact (not a personal email), and never a fake browser string or an AI-crawler name. Honour robots.txt and crawl-delays (RNZ 7 s, Farmers Weekly 5 s). Send conditional requests (ETag / If-Modified-Since). Give each feed a timeout so one failure never stops the rest. Cut snippets to about 200 characters even when the feed holds full text (1News, Spinoff, Axios, ProPublica, NPR, No Right Turn, Longreads). Show outlet names as text, never logos. Delete items after 30 days. Do not retry sites that block automated readers.

## Open questions not resolved by this research

The NZTA terms clause 2 wording; the Stuff/Masthead, NZME and Newsroom site terms; ABC, CBC and NPR RSS terms; whether the NEMA alert items carry map polygons (the feed was empty at test time); a working Canterbury section feed for Stuff/The Press; the Raspberry Pi's real power draw; and IPONZ and domain checks for the name shortlist.
