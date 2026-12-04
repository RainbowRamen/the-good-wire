# Official alert, weather, road and hazard data sources (NZ, focus Woodend / Waimakariri / Canterbury)

Research date: 5 December 2026. "VERIFIED" means the endpoint was fetched live from this machine on 5 Dec 2026 and returned real data. "UNVERIFIED" means taken from documentation/search only.

## What is the most reliable free path for (a) current weather + forecast for a given NZ town, (b) severe weather warnings by region, (c) civil defence emergencies, (d) road closures?

### Takeaway
Every core need has a free, keyless, machine-readable official or open feed: Open-Meteo (backup MET Norway) for weather, the MetService public CAP feed for severe weather, the NEMA Emergency Mobile Alert CAP feed for civil defence emergencies, and the NZTA traffic and travel JSON for state highway closures. GeoNet adds quakes, volcanoes and tsunami news. Region filtering works best by point-in-polygon matching on CAP polygons and by the region IDs in the NZTA data. Do not rely on matching place names.

### Cited Findings

**(a) Weather: current conditions and forecast**
- Open-Meteo forecast API, VERIFIED. `https://api.open-meteo.com/v1/forecast?latitude=-43.32&longitude=172.66&current=temperature_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=Pacific%2FAuckland` returned JSON with HTTP 200 and no key, snapped to the -43.339,172.590 grid cell (elevation 14 m), current temperature 20.3 °C, timezone Pacific/Auckland — live fetch, open-meteo.com.
- Open-Meteo free-tier terms: non-commercial only, under 10,000 calls/day, 5,000/hour, 600/minute and 300,000/month; limits apply per IP address and per application. Data is CC BY 4.0. Non-profit or private sites and apps without ads or subscriptions qualify, and donations or tip jars are allowed. Sites with ads or subscriptions do not qualify — [Open-Meteo Terms](https://open-meteo.com/en/terms)
- Open-Meteo warns that limits are per IP address, so shared hosting may hit them sooner. It suggests Cloudflare Workers because limits are then counted per Cloudflare user — [Open-Meteo Terms](https://open-meteo.com/en/terms)
- MET Norway (yr.no) Locationforecast 2.0, VERIFIED. `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=-43.32&lon=172.66` returned GeoJSON (about 39 KB) for Woodend with no key — live fetch.
- MET Norway terms: data is CC BY 4.0. Every request needs an identifying User-Agent (app name plus contact website or email), and fake or generic UAs count as abuse. Total traffic must stay under 20 req/s. Clients must honour the `Expires` header, use `If-Modified-Since`, and truncate coordinates to 4 decimals; 5 or more decimals return 403. Breaches can lead to a permanent ban — [MET Norway Terms of Service](https://api.met.no/doc/TermsOfService)
- MetService Point Forecast API (now sold via data.metservice.com / MetOcean console): a search summary describes a free "Starter" plan of 50,000 API units for personal use only, a 10-day horizon, and an `x-api-key` header. Units are counted as requests × variables × points — [MetService Point Forecast API page](https://about.metservice.com/products/point-forecast-api), [MetService developer docs](https://developer.metservice.com/docs/getting-started/). On a live fetch, the product page (`https://data.metservice.com/product/point-forecast-api`) showed tiers with "Included API units: 100,000 ($0.04 per additional 100 units)", "250,000 ($0.03/100)" and "1,500,000 ($0.02/100)", plus a "Starter" tier and a "Try for free" link to console.metoceanapi.com. The page is JS-rendered, so prices per tier could not be read reliably — [MetService Point Forecast API](https://data.metservice.com/product/point-forecast-api). A search snippet also cites a "Basic $30 USD" plan. CONFLICTING/UNVERIFIED: free unit allowance 50,000 vs 100,000.
- MetService overage charges apply automatically on paid plans, per a search result summary of MetService pages — [data.metservice.com products](https://data.metservice.com/products). UNVERIFIED.
- NIWA (merged with GNS Science on 1 July 2025 to become Earth Sciences New Zealand) offers forecasts "by API", but only on request through a form or enquiries@earthsciences.nz. No public pricing or free tier is published — [NIWA forecasting data services](https://niwa.co.nz/climate-and-weather/weather-and-climate-forecasting-services/weather-and-climate-forecasting-data-services)

**(b) Severe weather warnings (MetService CAP)**
- MetService public CAP feed, VERIFIED. `https://alerts.metservice.com/cap/rss` (RSS) and `https://alerts.metservice.com/cap/atom` (Atom) both returned HTTP 200 with no key. Each entry links to a full CAP 1.2 XML alert at `https://alerts.metservice.com/cap/alert?id=...` — live fetch.
- Feed copyright line: "Copyright Meteorological Service of New Zealand Limited, 2026. Licensed under Creative Commons BY 4.0." — live fetch of [MetService CAP RSS](https://alerts.metservice.com/cap/rss)
- CAP alert content, VERIFIED. Each alert has `<event>` (rain, wind and so on), `<severity>`, `<urgency>`, `<onset>`/`<expires>`, `<headline>` (e.g. "Heavy Rain Warning - Orange"), `<instruction>`, parameters `ColourCode` (Yellow/Orange/Red) and `ColourCodeHex`, `NextUpdate`, and `<area>` with `<areaDesc>` plus a lat,lon `<polygon>`. Alerts are XML-signed — live fetch of [a CAP alert](https://alerts.metservice.com/cap/alert?id=2.49.0.0.554.0.severeweather.nz.20261204075541695.5)
- Live example relevant to Woodend on 5 Dec 2026: "Strong Wind Warning - Orange" with areaDesc "The Canterbury High Country about and north of the Rangitata River, and the Canterbury Plains north of Christchurch", plus "Heavy Rain Warning - Orange" for "The headwaters of the Canterbury lakes and rivers" — live fetch of [MetService CAP Atom](https://alerts.metservice.com/cap/atom)
- The old `https://www.metservice.com/publicData/rss/warnings` URL returns 404, so it is dead — live fetch.
- NEMA lists the MetService CAP RSS as the official severe-weather CAP feed in its CAP-NZ feed table — [civildefence.govt.nz CAP page (fetched via curl)](https://www.civildefence.govt.nz/cdem-sector/common-alerting-protocol/)

**(c) Civil defence emergencies (NEMA)**
- NEMA Emergency Mobile Alert CAP feed, VERIFIED. `https://alerthub.civildefence.govt.nz/rss/pwp` and `https://alerthub.civildefence.govt.nz/atom/pwp` both returned HTTP 200 with no key; titled "New Zealand Emergency Mobile Alert feed – A feed of current or recent Emergency Mobile Alerts issued in New Zealand". The feeds were empty when fetched (no current EMA) — live fetch.
- Per NEMA's CAP-NZ table, this one feed carries alerts from NEMA, CDEM Groups, Ministry of Health, NZ Police, MPI and Fire and Emergency NZ. **This is the national aggregated feed of life-safety alerts** — [civildefence.govt.nz CAP page](https://www.civildefence.govt.nz/cdem-sector/common-alerting-protocol/) (fetched via curl; WebFetch got a 403)
- When an EMA is issued, the same information is published to the RSS and Atom CAP feeds, so systems without cellular access can receive it. NEMA can provide a test feed for development — [NEMA news: CAP feed for EMA is now live](https://civildefence.govt.nz/about/news-and-events/news-and-events/cap-feed-for-emergency-mobile-alert-is-now-live)
- The CAP-NZ technical standard (TS04/18) defines NZ CAP profile conventions — [CAP-NZ Technical Standard PDF](https://www.civildefence.govt.nz/assets/Uploads/documents/publications/guidelines/technical-standards/Common-Alerting-Protocol-CAP-NZ-Technical-Standard-TS04-18-FINAL.pdf)
- `https://www.civildefence.govt.nz/home/rss` returns a valid but EMPTY RSS channel ("official RSS Feed of the National Civil Defence website", no items). Don't use it — live fetch.
- Canterbury CDEM (cdemcanterbury.govt.nz) has an `/alerts/` page and a news-and-media page, but `/feed`, `/rss` and `/news/` all return 404. No RSS or CAP link was found in the homepage or alerts page HTML — live fetch.
- OASIS CAP-feed good practice: public consumers should filter to `scope=Public` and `status=Actual` — [OASIS CAP Feeds v1.0](https://docs.oasis-open.org/emergency-adopt/cap-feeds/v1.0/cap-feeds-v1.0.html)

**(d) Road closures (NZTA Waka Kotahi)**
- NZTA Traffic Application Server REST v4, VERIFIED. `https://trafficnz.info/service/traffic/rest/4/events/all/10` returned JSON (or XML when sent `Accept: application/xml`) with 305 road events and no key. Fields include `eventType`, `eventDescription`, `eventComments`, `alternativeRoute`, `impact`, `status`, `planned`, `startDate`/`endDate`, `locationArea`, `region {id,name}` (Canterbury = id 11), `way` (e.g. "01S"), `journey`, and WKT `geometry` — live fetch.
- Event types seen in the trafficnz v4 response: Road Work 109, Scheduled Road Work 97, Area Warning 92, Road Hazard 7. No "Road Closure" type appeared there — live fetch.
- NZTA Journeys map cache, VERIFIED but undocumented: `https://www.journeys.nzta.govt.nz/assets/map-data-cache/delays.json` returned a GeoJSON FeatureCollection of 246 events, including 11 "Road Closure" events (e.g. "SH 77 Windwhistle", "SH 78 Timaru"). Fields include `EventType`, `Impact`, `IsCritical`, `Status`, `ExpectedResolution` and `regions` (Canterbury = 21). Region names are in `https://www.journeys.nzta.govt.nz/assets/map-data-cache/regions.json` — live fetch.
- NZTA says the Traffic Application Server APIs need no account but users must follow the terms. InfoConnect APIs were decommissioned on 1 Oct 2024. Registering for the Traffic and Travel API Service means accepting NZTA's website terms and the Traffic and Travel Terms of Use, which restrict use to the purposes in clause 2. NZTA and local government reserve the right to charge for future new datasets — search summary of [NZTA Traffic and Travel API terms of use](https://nzta.govt.nz/traffic-and-travel-information/use-our-data/terms-of-use) and [NZTA use our data](https://nzta.govt.nz/traffic-and-travel-information/use-our-data). Full clause text could NOT be fetched: the site is behind Incapsula bot protection and returned empty pages and challenge HTML.
- The NZTA ArcGIS "NZTA_Highway_Information" FeatureServer is an alternative source — [ArcGIS REST directory](https://services.arcgis.com/CXBb7LAjgIIdcsPt/ArcGIS/rest/services/NZTA_Highway_Information/FeatureServer), [data.govt.nz catalogue](https://catalogue.data.govt.nz/dataset/nzta-highway-information1). UNVERIFIED (not fetched).
- Near Woodend: at fetch time there were no current events on SH1 at Woodend, Pegasus, Kaiapoi or Waikuku. Canterbury events included SH73 Russley–West Melton, SH1 Kaikōura–Cheviot and SH1 Greta Valley — live fetch.

**Other hazards**
- GeoNet quake API, VERIFIED. `https://api.geonet.org.nz/quake?MMI=3` returned GeoJSON (`application/vnd.geo+json;version=2`) with fields publicID, time, depth, magnitude, mmi, locality and quality; no key needed — live fetch.
- GeoNet volcanic alert levels, VERIFIED. `https://api.geonet.org.nz/volcano/val` returned GeoJSON with level, acc (aviation colour), activity and hazards per volcano — live fetch.
- GeoNet CAP quake feed, VERIFIED. `https://api.geonet.org.nz/cap/1.2/GPA1.0/feed/atom1.0/quake` (Atom) returned 200; it was nearly empty at fetch time — live fetch.
- GeoNet news, VERIFIED. `https://api.geonet.org.nz/news/geonet` (JSON) carries volcano bulletins and news — live fetch.
- GeoNet licence: CC BY 3.0 NZ. The CAP feed rights line reads "Copyright Earth Sciences New Zealand… Creative Commons Attribution 3.0 New Zealand License". The suggested acknowledgement names the GeoNet programme and its sponsors (NHC, Earth Sciences NZ, LINZ, NEMA, MBIE). The policy page gives no rate limits, and the sponsors accept no liability for accuracy — [GeoNet data policy](https://www.geonet.org.nz/policy); live fetch of the CAP feed.
- Tsunami: NEMA issues official tsunami warnings and EMAs through the alerthub CAP feed above, per the CAP-NZ table listing NEMA as an issuer — [civildefence.govt.nz CAP page](https://www.civildefence.govt.nz/cdem-sector/common-alerting-protocol/). GeoNet's tsunami page (`https://www.geonet.org.nz/tsunami`) is HTML only — live fetch.
- NZ Police news RSS, VERIFIED. `https://www.police.govt.nz/rss/news` returned RSS 2.0 with items whose description HTML includes a "Location:" field, e.g. "Central", "Bay of Plenty". A per-district path like `/rss/news/canterbury` returned 404 — live fetch.
- Fire and Emergency NZ: no public API or real-time fire danger or incident feed found. The NIWA-run FireWeather System (`fireweather.niwa.co.nz`) is a JS web app, and checkitsalright.nz is guidance HTML. `https://www.fireandemergency.nz/rss` returned an Incapsula bot-challenge page. Fire danger climatology exists only as static downloads — [FENZ fire weather climatology](https://fireandemergency.nz/research-and-reports/fire-weather-station-climatology-data-by-fire-district), [NIWA FireWeather](https://fireweather.niwa.co.nz/model_data); live fetches.
- Environment Canterbury: `https://www.ecan.govt.nz/data/riverflow/` is an HTML page showing "water levels at 155 river and lake sites in Canterbury". `/rss` returns 404, and the flood-warning URL redirected to the ECan homepage. No public flood-alert feed was found — live fetch.
- Christchurch City Council: `https://www.ccc.govt.nz/rss` and `https://newsline.ccc.govt.nz/rss` both returned 403 Incapsula bot-blocks to a scripted fetch — live fetch.
- Waimakariri District Council: `/rss` and `/news/rss` return 404, and the news page HTML had no RSS link. Boil water notices have been published via the council website and social media (Oxford, Nov 2023) — [WDC boil water notice PDF](https://www.waimakariri.govt.nz/__data/assets/pdf_file/0024/148353/231122187997-Issue-Boil-Water-Notice-Oxford-Urban-and-Rural-No.-2-22-November-2023-High-Turbidity.pdf). The national regulator says the council website is the first place to check for drinking water notices — [Taumata Arowai drinking water notices](https://www.taumataarowai.govt.nz/for-communities/emergencies/drinking-water-notices)

### Inferences
- Recommended stack:
  - Weather: Open-Meteo, with MET Norway as fallback.
  - Severe weather: MetService CAP Atom feed, filtered by point-in-polygon against the user's chosen town (Woodend ≈ -43.32, 172.66).
  - Civil defence, tsunami and other EMAs: NEMA alerthub CAP feed.
  - Quakes and volcanoes: GeoNet.
  - Roads: NZTA trafficnz.info REST v4 (documented) filtered by `region.name == "Canterbury"` and `way == "01S"`, or by distance from the user's town using `geometry`. The Journeys `delays.json` could be a secondary source for "Road Closure" typed events.
- Filtering by region: CAP polygons are the only robust method nationally, because `areaDesc` text such as "Canterbury Plains north of Christchurch" doesn't map cleanly to districts. Each town in the app's picker needs a lat/lon.
- The alerts banner should be fed only by MetService Orange/Red warnings (plus Yellow Watches optionally), any NEMA EMA, and NZTA events with `impact` of closure or `IsCritical`. This keeps "never hidden" meaningful.
- Fetching every 1–2 hours from one server is far under every rate limit found (Open-Meteo 10k/day; MET Norway 20 req/s). For weather, cache one response per town (not per user) server-side.
- The MetService point forecast API isn't worth it: the free tier is personal-use only and the allowance is unclear. Open-Meteo already blends national models, but how good it is for NZ (e.g. NW föhn winds on Canterbury Plains) wasn't evaluated here.
- Two-hourly polling of the alert feeds doesn't suit fast events such as tsunamis. Poll alerthub and MetService CAP more often (e.g. every 10–15 min, both are tiny files), or say in the app that it is not a warning system and point to EMA and the official channels.

### Gaps
- Exact text of the NZTA Traffic and Travel Terms of Use, clause 2 permitted uses (attribution, non-commercial wording, polling limits): the page could not be fetched because of Incapsula bot protection. The user should open https://www.nzta.govt.nz/traffic-and-travel-information/use-our-data/terms-of-use/ in a browser and check it before launch.
- The meaning of the `/10` path segment in the trafficnz v4 `events/all/10` URL, and whether a documented per-region endpoint exists (`events/byregion/12` returned 404), are undocumented here.
- Why the trafficnz v4 feed contained no "Road Closure" events while Journeys `delays.json` showed 11 is unresolved. They may use different type mappings or the closures may be council-sourced.
- MetService Point Forecast API exact free-tier size (50k vs 100k units) and commercial terms: conflicting and unverified.
- Open-Meteo forecast accuracy for Canterbury compared with MetService: no source evaluated.
- Whether the alerthub CAP items carry polygons or area codes for district filtering could not be seen, because the feed was empty at fetch time. The CAP-NZ standard PDF should be checked.

## What are the licensing constraints for each source?

### Takeaway
Most sources are CC BY (attribution required): MetService CAP (CC BY 4.0), Open-Meteo (CC BY 4.0, non-commercial free tier only), MET Norway (CC BY 4.0 plus strict User-Agent and caching rules) and GeoNet (CC BY 3.0 NZ). NZTA data is free with no account, but it comes under its own terms of use, which could not be read in full. The app must stay ad-free and subscription-free to remain inside Open-Meteo's free tier.

### Cited Findings
- MetService CAP: "Licensed under Creative Commons BY 4.0", copyright MetService 2026 — live fetch of [MetService CAP RSS](https://alerts.metservice.com/cap/rss)
- Open-Meteo: CC BY 4.0; free use is non-commercial only (no ads or subscriptions; donations OK); 10k/day, 5k/hour, 600/min and 300k/month caps; may block misuse without notice — [Open-Meteo Terms](https://open-meteo.com/en/terms)
- MET Norway: CC BY 4.0 (credit, link to the licence, note changes). Requires an identifying User-Agent with contact details and caching per `Expires`/`Last-Modified`, and has a 20 req/s ceiling — [MET Norway ToS](https://api.met.no/doc/TermsOfService)
- GeoNet: CC BY 3.0 NZ; acknowledge GeoNet and its sponsors; no liability — [GeoNet policy](https://www.geonet.org.nz/policy)
- NZTA: Traffic Application Server APIs need no account but are bound by the Traffic and Travel Terms of Use (clause 2 permitted purposes). NZTA reserves the right to charge for future new datasets — search summary of [NZTA terms of use](https://nzta.govt.nz/traffic-and-travel-information/use-our-data/terms-of-use)
- MetService Point Forecast API free Starter tier: "personal use only" — search summary of [MetService Point Forecast API](https://about.metservice.com/products/point-forecast-api) (UNVERIFIED)
- NEMA alerthub feed: no explicit licence statement in the feed, which was empty at fetch time; it exists specifically so other systems can redistribute EMAs — [NEMA CAP feed announcement](https://civildefence.govt.nz/about/news-and-events/news-and-events/cap-feed-for-emergency-mobile-alert-is-now-live)
- NZ Police RSS: no licence line in the feed header — live fetch of [Police RSS](https://www.police.govt.nz/rss/news)

### Inferences
- A footer "Data sources" line plus an About page should cover attribution: "Weather data by Open-Meteo.com (CC BY 4.0)", "Severe weather warnings © MetService (CC BY 4.0)", "Earthquake/volcano data: GeoNet (CC BY 3.0 NZ)", "Traffic data: NZTA Waka Kotahi", "Emergency alerts: NEMA".
- Hosting on shared free platforms (e.g. Vercel or Netlify serverless) may share outbound IPs with other users and hit Open-Meteo limits. Use a scheduled server-side fetch with caching, or MET Norway as fallback.
- MET Norway's User-Agent must name the app plus a contact. Use a project website or a generic project email, not the user's personal email, unless the user agrees.
- Show alerts verbatim with "Issued by" and a link to the official source. Never rewrite them with AI, to avoid liability and misinformation.

### Gaps
- The NZTA clause 2 wording (and whether attribution is required) could not be read; see above.
- NEMA, NZ Police and NZTA have no explicit open licence statement in their feeds. NZ Government Open Access and Licensing (NZGOAL, usually CC BY 4.0) may apply, but this was not confirmed for these feeds.

## Where are the gaps where only websites or Facebook/social media are used (no feed)?

### Takeaway
Regional and district-level alerts are the weak spot: Canterbury CDEM, Waimakariri District Council, Christchurch City Council, Environment Canterbury flood warnings, FENZ fire danger and incidents, and boil water notices all lack a public RSS, CAP or API feed. Life-threatening regional civil defence alerts do reach the national NEMA alerthub feed when an EMA is sent, but lower-level local notices (water outages, local road closures, river warnings) appear only on council websites or social media.

### Cited Findings
- Canterbury CDEM: `/feed`, `/rss` and `/news/` return 404; no feed link was found on the homepage or the `/alerts/` page — live fetch of [cdemcanterbury.govt.nz](https://www.cdemcanterbury.govt.nz/)
- Waimakariri DC: no RSS (`/rss` and `/news/rss` return 404). Water notice updates go via the website and social media — live fetch; [WDC boil water notice](https://www.waimakariri.govt.nz/__data/assets/pdf_file/0024/148353/231122187997-Issue-Boil-Water-Notice-Oxford-Urban-and-Rural-No.-2-22-November-2023-High-Turbidity.pdf)
- Christchurch City Council: RSS URLs are blocked to scripts (403 Incapsula) — live fetch.
- ECan: river data is shown as an HTML page only; `/rss` returns 404 — live fetch of [ECan river flow](https://www.ecan.govt.nz/data/riverflow/)
- FENZ: no public fire danger or incident feed found. Historical attempts to use incident data relied on scraping — search summary; [FENZ seasonal outlook](https://www.fireandemergency.nz/fire-seasons-permits/seasonal-fire-danger-outlook/)
- Boil water notices: there is no national feed. Taumata Arowai directs people to the council website first — [Taumata Arowai](https://www.taumataarowai.govt.nz/for-communities/emergencies/drinking-water-notices)
- The national civildefence.govt.nz RSS exists but is empty — live fetch of [civildefence RSS](https://www.civildefence.govt.nz/home/rss)
- NZTA trafficnz data covers state highways ("SH ..." locationArea throughout); local council road closures were not evident — live fetch.

### Inferences
- The app should not scrape council sites or Facebook: many are behind bot protection, and scraping conflicts with the brief's "respect robots.txt and terms". Instead, show a static "Local official links" card per region: council alerts page, CDEM group page, ECan river levels, FENZ checkitsalright, the NZTA Journeys map, and the council Facebook page as a plain link.
- The national NEMA EMA feed is the only national aggregated civil defence feed. Each region's CDEM group otherwise publishes on its own website and Facebook, so nationally the pattern matches Canterbury.
- Local (non-state-highway) road closures around Woodend, such as Waimakariri council roads, are a coverage gap. The NZTA Journeys `delays.json` included a "News" item linking to South Island council websites, which suggests NZTA itself defers to councils for local roads.

### Gaps
- Whether Waimakariri DC uses the Antenno alerts app, or offers an email or SMS alert service: no source found.
- Whether any CDEM group (e.g. Canterbury) publishes its own CAP feed separate from the NEMA alerthub: the CAP-NZ table mentions CDEM Group regional alert feeds generally, but no Canterbury-specific URL was found.
- Whether ECan's river and flood data is available via an official API (e.g. data.ecan.govt.nz or Hilltop services) was not researched in depth.
