# Legal risk, hosting costs, AI model costs and name clashes for a family NZ news aggregator PWA

Research date: 5 December 2026. Scope: a free, non-commercial, no-ads, no-login PWA for about 5 to 30 people that reads about 150 RSS feeds every 1 to 2 hours, keeps stories for 30 days, and shows headline, short snippet, thumbnail, outlet, time and link.

**Exchange rate used: 1 USD = NZ$1.8586** (Wise mid-market, fetched 5 Dec 2026, page timestamp 18:41 UTC, no date shown) — [Wise](https://wise.com/gb/currency-converter/usd-to-nzd-rate). CAUTION: other snapshots disagree. An OFX page showed about 1.72, a currencyconvert.online page showed 1.7234 on 27 Jul 2026 with a 12-month range of 1.65 to 1.79, and a forecast site implied about 1.62 for Dec 2026 — [currencyconvert.online](https://currencyconvert.online/usd/nzd), [OFX](https://www.ofx.com/en-nz/exchange-rates/usd-to-nzd/), [longforecast](https://longforecast.com/nzd-to-usd-forecast-2017-2018-2019-2020-2021-new-zealand-dollar). 1.8586 is the only live figure fetched, and it is at the high (conservative) end, so the NZ$ figures below are, if anything, overstated. Re-check before deciding. Card foreign-transaction fees (often about 2 to 3%) are not included.

Verification key: **[V]** = checked against a primary or official page this session. **[S]** = secondary source only. **[U]** = unverified or background knowledge, needs checking.

---

## 1. Legal risk (NZ copyright, news bargaining laws, privacy, mitigations)

### Takeaway
The legal risk is low for a private, non-commercial, link-first aggregator that shows only headlines, very short snippets and links. The two real exposures are **thumbnails (photographs)** and **long snippets**. NZ's fair-dealing defence for reporting current events expressly excludes photographs, and no NZ case has decided whether news aggregation is lawful. The NZ Fair Digital News Bargaining Bill is on hold and would only ever cover large designated platforms. Australia's News Bargaining Incentive applies only above A$250m of Australian digital advertising revenue. Neither affects this app.

### Cited findings
**Copyright Act 1994, s42 (fair dealing for criticism, review and news reporting)**
- s42 covers criticism, review and news reporting. Fair dealing for reporting current events needs a "sufficient acknowledgement" unless the report is made by sound recording, film or communication work — [Copyright Licensing NZ fact sheet](https://www.copyright.co.nz/downloads/assets/5212/1/fact-sheet:-fair-dealing-in-new-zealand.pd); [Act text, 2017 consolidation (PDF)](https://legislation.govt.nz/act/public/1994/143/en/2017-03-01.pdf) [S/V-partial: text not read in full this session]
- **The news-reporting exception does not apply to photographs**, so permission is always needed to reproduce or communicate photographs when reporting current events — [Copyright Licensing NZ support: Fair Dealing](https://support.copyright.co.nz/portal/en/kb/articles/fair-dealing-5pzi9g) [S]
- Whether a dealing is "fair" depends on the facts of the case — [University of Otago copyright guidance](https://www.otago.ac.nz/about/administration/copyright/what-is-fair-dealing-with-copyright-material) [S]
- A member's bill (Copyright (Parody and Satire) Amendment Bill 2024) would add s42A for parody and satire. It is not relevant here, and whether it was enacted was not confirmed — [legislation.govt.nz](https://www.legislation.govt.nz/bill/members/2024/96/en/latest/) [V-exists]

**Are headlines protected by copyright?**
- *Fairfax Media Publications v Reed International Books Australia* [2010] FCA 984 (Federal Court of Australia) held there was **no copyright in the newspaper headlines** in dispute, which were too insubstantial. Fairfax also failed on the headline-plus-article and edition-compilation claims — [Federal Court judgment](https://www.judgments.fedcourt.gov.au/judgments/Judgments/fca/single/2010/2010fca0984); [Mondaq summary](https://www.mondaq.com/australia/publishing/116138/is-this-headline-protected-by-copyright-federal-court-says-no-as-fairfax-loses-copyright-infringement-case) [V]
- In the UK, *Newspaper Licensing Agency v Meltwater* held that headlines **can** be protected, and that media-monitoring users infringe without a licence. Commentary notes it distinguished Fairfax — [Mondaq](https://mondaq.com/australia/media-telecoms-it-entertainment/109846/is-there-copyright-in-this-headline-not-according-to-the-federal-court); [Bill Bennett (NZ commentary)](https://billbennett.co.nz/copyright-newspaper-headlines) [S]
- **No NZ court decision on news aggregation or headline copyright was found** (see Gaps).

**NZ Fair Digital News Bargaining Bill**
- Introduced by the Labour government in 2023 to make large digital platforms (Google, Meta) bargain with NZ news media — [legislation.govt.nz bill 2023/278](https://www.legislation.govt.nz/bill/government/2023/0278/latest/whole.html) [V-exists]
- In July 2024 the coalition said it would proceed with amendments. The key change was a **ministerial designation framework**, under which the Minister chooses which platforms are covered, plus closer alignment with Australia's code — [Beehive release](https://www.beehive.govt.nz/release/government-taking-action-support-media-sector); [ODT](https://www.odt.co.nz/news/national/govt-press-ahead-fair-digital-news-bargaining-bill) [S]
- **Current status: on hold.** A Newswire correction dated 13 Jul 2026 says the bill was taken off Parliament's agenda and formally put on hold in December 2024. A spokesperson for Minister Goldsmith said "No decisions have been made. When we have something to announce, we will." — [Newswire correction](https://newswire.co.nz/2026/07/government-revives-plan-google-meta-pay-new-zealand-news/) [V]. A Goodoil News opinion piece dated 21 Sep 2026 claims the bill was "resurrected", which is not confirmed by any official source — [Goodoil](https://goodoil.news/bending-the-knee/) [S, conflicting]. The bills.parliament.nz page failed to load this session.

**Australia: News Media Bargaining Incentive (2026)**
- Passed the Australian Parliament in August 2026 — [mi-3, 21 Aug 2026](https://www.mi-3.com.au/21-08-2026/news-media-bargaining-incentive-clears-parliament-275-charge-be-levvied-big-tech); [KPMG Sept 2026](https://kpmg.com/us/en/taxnewsflash/news/2026/09/australia-enactment-news-media-bargaining-incentive-law-targeting-large-digital-platforms.html) [S]
- Applies only to entities running significant social media or search services (more than 5m monthly Australian users for social, more than 10m for search) **and** earning more than **A$250m** of Australian digital advertising revenue a year. Platforms can offset the charge by making deals with publishers — [ATO](https://www.ato.gov.au/about-ato/new-legislation/in-detail/businesses/news-bargaining-incentive); [mi-3, Apr 2026](https://www.mi-3.com.au/28-04-2026/big-tech-levy-lands-250m-threshold-triggers-charge-social-and-search-giants-150-170) [S]. The rate is reported as 2.25%, with some reports saying 2.5% or 2.75% (conflicting).

**Privacy Act 2020**
- No sources fetched this session. [U] Background: the Privacy Act's Information Privacy Principles apply to "personal information" an agency collects. Preferences kept only in the browser's localStorage on each person's device are never collected by the app, so obligations are minimal. Residual personal information comes from server or CDN access logs (IP addresses), which hosts such as Cloudflare or GitHub keep, and from any feedback or takedown email address.

### Inferences
- Headlines and links: very low risk (Fairfax line of authority, and links are not copies). Short snippets taken from the publisher's own RSS `<description>`: low risk, because publishers syndicate RSS for display by readers. Still, keep snippets short (for example 1 to 2 sentences, at most about 200 characters), attribute every item, and link prominently.
- Thumbnails are the highest-risk element, because the s42 news exception excludes photographs. Mitigations:
  - **Hotlink** (`<img src>` pointing at the publisher's own URL) only images the feed itself supplies, in `media:thumbnail`, `media:content` or `enclosure` tags, rather than copying or re-hosting them.
  - Use a small display size and `referrerpolicy` defaults.
  - Show a text or logo fallback when no feed image exists.
  - Never scrape `og:image` from article pages where the terms forbid it.
  - Note: whether hotlinking is a "communication to the public" in NZ has not been tested by any case [U].
- News bargaining laws: no relevance. Both target platforms with hundreds of millions in revenue or ministerial designation.
- Best-practice mitigations to write into the app:
  - Link-first design; no full text, no reader mode, no caching of article bodies.
  - Honour robots.txt and terms of use, and use RSS or permitted APIs only.
  - Identify the fetcher with a descriptive User-Agent and a contact address.
  - Honour takedown or opt-out requests promptly, with a one-line "remove source" config.
  - Clear outlet attribution and time.
  - Respect HTTP caching (ETag, If-Modified-Since) so the app is a polite fetcher.
  - Keep the app private (unlisted URL, optional Cloudflare Access or a shared link) rather than a public site.
  - Expire items after 30 days.

### Gaps
- No NZ case law on news aggregators, snippets or hotlinked thumbnails was found. The full s42 wording (including the photograph exclusion in s42(3)) should be read directly on legislation.govt.nz.
- Privacy Act points are background knowledge and were not verified this session.
- The final Australian NBI rate and commencement date were not confirmed.

---

## 2. Hosting comparison

### Takeaway
The best free fit is **GitHub Actions (hourly cron) fetching feeds and writing static JSON**, served by **Cloudflare Pages or GitHub Pages**. Public repos get unlimited free standard-runner minutes, and private repos get 2,000 minutes a month, which is enough for an hourly job of 1 to 2 minutes. The risks are cron delays and dropped runs, plus auto-disabling after 60 days of inactivity on public repos. **The Cloudflare Workers free tier is marginal** for 150 feeds: each invocation allows only 50 external subrequests and 10 ms of CPU. The Workers Paid plan (about US$5 a month, [U]) removes those limits. Vercel Hobby cron runs only once a day, so it does not fit.

### Cited findings
**Cloudflare Workers / Pages (free) [V]**
- Free plan:
  - 100,000 requests per day, resetting at midnight UTC.
  - **10 ms CPU** per HTTP request and per Cron Trigger.
  - **50 external subrequests per invocation** and 1,000 subrequests to Cloudflare services.
  - **5 Cron Triggers per account**.
  - Cron wall-clock limit of 15 min; 128 MB memory.
  - Source: [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- Time spent waiting on network fetches does not count toward CPU time — [Cloudflare limits (search summary)](https://developers.cloudflare.com/workers/platform/limits/) [S]
- Paid plan: 10,000 subrequests; cron CPU of 30 s (interval under 1 h) or 15 min (interval of 1 h or more) — same source [S]
- D1, KV and R2 free-tier quotas and the Workers Paid price were **not fetched** this session [U: Workers Paid has historically been US$5/month, about NZ$9.30].

**GitHub Actions + GitHub Pages [V]**
- Standard GitHub-hosted runners are free for **public repos**. The GitHub Free plan includes **2,000 minutes a month** for private repos — [GitHub billing docs](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Hosted-runner prices dropped up to 39% on 1 Jan 2026, with free quotas unchanged — [GitHub changelog](https://github.blog/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/). A secondary claim of a switch to a "$12 dollar allowance" from 28 Oct 2026 is **unverified** — [dev.to](https://dev.to/kalemi/how-github-actions-pricing-works-m0o) [S]
- Schedule behaviour, from [GitHub docs: events that trigger workflows](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows):
  - Shortest interval is every 5 minutes.
  - Runs "can be delayed during periods of high loads".
  - "some queued jobs may be dropped".
  - "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days."

**Netlify [S]**
- Free plan: 300 credits a month. When the limit is reached, projects **pause until the next billing cycle**. Scheduled functions count as compute. Compute is listed at 10 credits per GB-hour in the docs but 5 in the launch changelog (conflict). Personal plan is US$9/month for 1,000 credits — [Netlify credit-based plans](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/); [Netlify changelog](https://www.netlify.com/changelog/netlify-pricing-update-introducing-credit-based-plans/)

**Vercel Hobby [S]**
- Hobby cron jobs: up to 100, but the **minimum interval is once per day**, with ±59 min precision. More frequent expressions fail at deploy — [Vercel cron usage & pricing](https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing). Cron Jobs are being migrated to "Schedules" (beta; Hobby gets 5,000 runs per billing period) — [Vercel schedules limits](https://vercel.com/docs/schedules/limits)
- Non-commercial clause: Hobby is described as for "personal projects". The explicit non-commercial wording was not confirmed this session [U] — [Vercel Hobby](https://vercel.com/docs/plans/hobby)

**Low-cost VPS**
- Hetzner raised prices on 1 Apr 2026 and again for new orders from 15 Jun 2026. In the official table, CAX11 goes from €4.49 to **€5.99/month** excluding VAT and IPv4. Cost-optimised CX/CAX lines are reported as "currently not available" at times — [Hetzner price adjustment](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/); [findstack](https://findstack.com/resources/hetzner-price-increase-2026) [V/S]. A EUR→NZD rate was not fetched; at roughly 2.0 to 2.2 NZD per EUR [U], that is about NZ$12 to 14/month. Hetzner has no Australia/NZ region [U].
- Vultr Sydney, DigitalOcean, Catalyst Cloud NZ, Fly.io, Render and Oracle Cloud Always Free: **no current pricing was retrieved** (see Gaps).

**Home hardware (Raspberry Pi 5)**
- PB Tech NZ prices (snapshots dated Feb to Oct 2026), all including GST — [PB Tech](https://www.pbtech.co.nz/product/SEVRBP0445/Raspberry-Pi-5-1GB-LPDDR4-24GHz-Quad-Core-ARM-Cort); [4GB kit](https://www.pbtech.co.nz/product/SEVRBP0855/Raspberry-Pi-5-4GB-Entry-Level-Starter-Kit-Pack-Wh) [S]:
  - Pi 5 1GB bare board: NZ$108.34.
  - Pi 5 4GB starter kit: NZ$309.00.
  - An 8GB starter kit was listed at NZ$206.10, which looks anomalous; verify before relying on it.
- NZ electricity: national average about **39.3 c/kWh incl. GST** (MBIE QSDEP, early 2026), about 40.6 c per Canstar's method. Prices rose 6.8% in H1 2026 after 8.0% in 2025 — [calculate.co.nz](https://www.calculate.co.nz/reference/nz-electricity-prices.php); [Canstar](https://www.canstar.co.nz/energy/average-electricity-costs-per-kwh/); [Electricity Authority](https://www.ea.govt.nz/news/general-news/data-shows-68-increase-to-power-bills-across-households-and-small-businesses/) [S]

### Inferences
- **Cloudflare Workers free tier with 150 feeds:** one invocation can fetch only 50 feeds. You would need 3 or more crons (5 are allowed), each handling a third of the feeds, or fan-out via service bindings or Queues. Parsing about 50 XML feeds inside 10 ms of CPU is likely to exceed the limit (Error 1102). **Not reliable on Free. Workers Paid (about NZ$9.30/month [U]) is comfortable.**
- **GitHub Actions:** an hourly run of about 1 to 2 min uses 720 to 1,440 min/month. That is free on a public repo and fits within 2,000 min on a private repo. A run every 2 hours halves this. To avoid the 60-day disable, the workflow should commit the generated JSON (any repo activity counts; whether bot commits count is [U]) or the owner can re-enable it. Delays of 10 to 30+ min at the top of the hour are common anecdotally [U]. Schedule at an odd minute (for example `:17`).
- **Netlify Free** is risky because the site pauses if credits run out. **Vercel Hobby** fails the hourly requirement.
- **Raspberry Pi 5 at home:**
  - At about 4 to 8 W average draw [U], it uses 2.9 to 5.8 kWh a month, which costs about **NZ$1.15 to 2.30 a month** at 39.3 c/kWh.
  - Upfront cost is about NZ$200 to 310.
  - Exposure via Cloudflare Tunnel avoids opening router ports [U: Tunnel is free].
  - Risks: power or internet outages in Woodend, SD-card wear, security patching, and the owner being the only maintainer.
- **Indicative monthly NZ$:**
  - GitHub Actions + Pages / Cloudflare Pages: $0.
  - Cloudflare Workers Paid: about $9.30 [U].
  - Hetzner CAX11: about $12 to 14 [U].
  - Pi 5: about $1 to 2 for power, plus hardware.

### Gaps
- No current figures were retrieved for:
  - Cloudflare D1, KV and R2 free quotas.
  - Workers Paid price.
  - Fly.io (free allowance largely removed for new users [U]).
  - Render (free web services spin down; free cron not offered [U]).
  - Oracle Cloud Always Free (4 Arm OCPU / 24 GB [U]; idle-reclaim risk).
  - DigitalOcean, Vultr Sydney and Catalyst Cloud NZ prices.
  - The EUR→NZD rate.
- Raspberry Pi 5 power draw was not sourced this session.

---

## 3. AI model costs and non-AI alternatives

### Takeaway
At the stated workload (90,000 classifications a month plus 30 digests), the cheapest current small models cost **about NZ$1.30 to 5.50 a month**. Examples: Claude Haiku 5.5, GPT-5-nano, Gemini 2.5 Flash-Lite, especially via the Batch API. Older or larger "small" models (Haiku 4.5, GPT-5-mini) cost NZ$13 to 42. OpenAI and Anthropic both support self-set limits that stop requests. Google Cloud budgets alone do **not** stop spending, but a separate Gemini API spend cap exists. Rule-based alternatives (keywords, MinHash, VADER) cost NZ$0 and are good enough for v1.

### Workload assumption
- Classification: 3,000 stories/day × 30 days = 90,000 calls. At 150 input and 20 output tokens each, that is 13.5M input and 1.8M output tokens.
- Digest: 30 per month × (5,000 input + 300 output) = 0.15M input and 0.009M output tokens.
- **Total about 13.65M input and 1.81M output tokens a month.** Rate is NZ$1.8586 per USD.
- Caveat: real prompts carry an instruction or system prompt. Sending each story separately with a 300-token instruction would roughly triple input cost. Grouping 20 to 50 stories per request (or caching the instruction prefix) keeps costs near the figures below.

### Cited findings: prices per 1M tokens (USD)
| Model | Input | Output | Batch in / out | Source |
|---|---|---|---|---|
| Claude Haiku 5.5 (prompts ≤100k) | $0.10 | $0.50 | $0.05 / $0.25 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) [V] |
| Claude Haiku 4.5 | $1.00 | $5.00 | $0.50 / $2.50 | same [V] |
| GPT-5-nano | $0.05 | $0.40 | $0.025 / $0.20 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) [V] |
| GPT-5.4-nano | $0.20 | $1.25 | $0.10 / $0.625 | same [V] |
| GPT-5-mini | $0.25 | $2.00 | $0.125 / $1.00 | same [V] |
| Gemini 2.5 Flash-Lite | $0.10 | $0.40 | $0.05 / $0.20 | [Google AI pricing](https://aistudio.google.com/docs/pricing) [V] |
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $0.125 / $0.75 | same [V] |
| Gemini 3.5 Flash-Lite | $0.30 | $2.50 | $0.15 / $1.25 | same [V] |
| Gemini 3.8 Flash | $0.75 (to 31 Dec 2026), then $1.50 | $3.75, then $7.50 | half | same [V] |

- Anthropic: Claude 4.7 and later models use a newer tokenizer that produces about **30% more tokens** for the same text. There is **no free tier**; the minimum credit purchase is US$5. The Batch API gives 50% off — [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) [V]
- Google: every Flash/Flash-Lite model listed has a **free tier** (standard, not batch). For free-tier content, "Used to improve our products" = **Yes**; for paid, No — [Google AI pricing](https://aistudio.google.com/docs/pricing) [V]. Free-tier rate limits were not captured.
- Third-party claims about "GPT-5.6 Luna" or "GPT-6 Luna" pricing were found only on aggregator blogs and were not confirmed on OpenAI's page — [tech-insider](https://tech-insider.org/ca/claude-haiku-vs-gpt-5-6-luna-vs-gemini-flash-lite-2026/) [S, unverified].

### Monthly cost estimates (computed; NZ$ at 1.8586)
| Model | Standard US$ | Standard NZ$ | Batch NZ$ |
|---|---|---|---|
| GPT-5-nano | 1.41 | **2.62** | **1.31** |
| Gemini 2.5 Flash-Lite | 2.09 | **3.88** | **1.94** (or $0 on free tier, with data used for training) |
| Claude Haiku 5.5 | 2.27 (about 2.95 with +30% tokenizer) | **4.22 (about 5.49)** | **2.11 (about 2.75)** |
| GPT-5.4-nano | 4.99 | 9.27 | 4.64 |
| Gemini 3.1 Flash-Lite | 6.13 | 11.39 | 5.69 |
| GPT-5-mini | 7.03 | 13.07 | 6.53 |
| Gemini 3.5 Flash-Lite | 8.62 | 16.02 | 8.01 |
| Claude Haiku 4.5 | 22.70 | 42.19 | 21.10 |

The digest alone (0.15M input + 9k output) costs only a few cents a month on any of these models.

### Hard spending caps
- **OpenAI** [V-search]:
  - You can set a **hard spend limit** per organisation or per project.
  - Once it is reached, requests get a 429 with `project_spend_limit_exceeded` or `organization_spend_limit_exceeded`.
  - Alerts alone do not cap spending.
  - Forum reports say hard caps were missing for a period and later returned.
  - Sources: [OpenAI spend limits](https://developers.openai.com/api/docs/guides/spend-limits); [community forum](https://community.openai.com/t/project-limits-not-being-respected/1300634)
- **Anthropic** [S]:
  - Each usage tier has a monthly spend cap. Usage pauses when the cap is reached, until the next month.
  - Organisations can set their own lower spend limit; once reached, requests are rejected. Sources disagree on whether that returns a 400 or 429 error.
  - Workspace limits exist too.
  - Prepaid credits with auto-reload off act as a natural hard cap [U].
  - Sources: [Anthropic spend limits API](https://platform.claude.com/docs/en/api/organization/spend_limits); [rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- **Google** [S]:
  - Standard Cloud Billing budgets are alerts only and "do not automatically cap" spending.
  - Separate **spend-cap budgets** for the Gemini API do stop calls. They are described as experimental, with about a 10-minute enforcement lag.
  - Sources: [Google Cloud spend caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps); [Medium explainer](https://medium.com/@shubhamnv2/gemini-api-spend-caps-explained-googles-new-cost-controls-are-late-but-here-s-how-to-use-them-aa9e65b15471)
- **Cloudflare AI Gateway** offers spend limits in front of providers — [Cloudflare blog](https://blog.cloudflare.com/ai-gateway-spend-limits/) [S, not read]

### Non-AI alternatives [U: from background knowledge, not fetched]
- **Topics:** keyword or regex rules per section, plus the feed's own category tags and the source's configured type (for example, a games site goes to Interests).
- **Duplicates:** normalise titles, then compare with TF-IDF cosine similarity or MinHash/LSH on word shingles over a 48-hour window. Libraries are available in JavaScript and Python.
- **Good news / distressing:** a sentiment lexicon (VADER, AFINN), plus distress keyword lists (crash, killed, abuse...) and an allow-list of good-news outlets (for example Good News Network).
- **Digest:** pick the top N story clusters by number of outlets covering them, and show headlines only (no generated prose).
- Cost: NZ$0, deterministic and easy to tune. Weaker on nuance and sarcasm.

### Inferences
- If AI is used, Haiku 5.5, GPT-5-nano or Gemini 2.5 Flash-Lite through the Batch API (which suits hourly, non-urgent classification) costs about **NZ$1.50 to 3 a month**.
- A hard cap of **NZ$10 (about US$5) a month** gives more than 2× headroom. The simplest true cap is prepaid credit with auto-reload off.
- Avoid Gemini's free tier if you don't want the content used for training. This matters little here, since the content is public headlines.

### Gaps
- Not retrieved:
  - Mistral Small, DeepSeek and Groq-hosted Llama prices.
  - Gemini free-tier rate limits.
- Haiku 5.5's exact tokenizer overhead was not confirmed; the +30% figure is from the general note for 4.7+ models.

---

## 4. Name clashes

### Takeaway
"Tūī" clashes with the very well-known **Tui beer brand (DB Breweries/Heineken)** and the global **TUI travel group**. "The Kākā" is an established NZ political newsletter, so it clashes directly in the news space. "Southerly" is used by an iPad weather app and an Australian literary journal, and by NZ media campaigns. "Daylight" is an NZ digital studio that builds news products. "The Good Wire" produced no clashes found. For a private family app, none of these are legal blockers, but avoid **Tūī** and **Kākā**.

### Cited findings
- **Tūī / Tui:** Tui is DB Breweries' lager brand. DB is owned by Heineken (via Asia Pacific Breweries) and is protective of its trade marks (for example, it trademarked "Radler") — [Wikipedia: DB Breweries](https://en.wikipedia.org/wiki/DB_Breweries); [Wikiwand: Tui (beer)](https://wikiwand.com/en/Tui_(beer)) [S]. TUI AG (the travel company) has a large app and trade mark portfolio [U]. Note: one search result (cavac.at) contained an embedded prompt-injection instruction; it was ignored and not used.
- **The Kākā:** Bernard Hickey's paid NZ political and economic Substack, active in 2026 (podcasts, "Dawn Chorus" briefings) — [The Kākā](https://thekaka.substack.com/p/welcoming-cathrine-dyer-to-the-kaka) [V]. A direct news-media clash.
- **Southerly:** an App Store **weather** app "Southerly" by Terminal Velocity Ltd (paid, iPad) — [App Store](https://apps.apple.com/ca/app/southerly/id6778263689); [Product Hunt](https://www.producthunt.com/p/southerly). *Southerly* is a long-running Australian literary journal — [Wikipedia disambiguation](https://en.wikipedia.org/wiki/Southerly). "The Southerly" had an NZ launch campaign covered by StopPress (a honey/whisky brand per the search summary) — [StopPress](https://stoppress.co.nz/news/wind-powers-the-southerlys-launch-campaign/) [S]
- **Daylight:** an NZ technology and creative studio that has built news products (Pacific Media Network platform) — [LinkedIn](https://nz.linkedin.com/company/daylight-nz); [StopPress tag](https://stoppress.co.nz/tag/daylight/). The Fiji Sun news app is published by "Daylight Creative Limited" — [mwm.ai](https://mwm.ai/apps/fiji-sun/6748784124) [S]
- **The Good Wire:** no app, trade mark or media brand found in searches [S, negative result]
- **IPONZ searches:** not performed (the IPONZ database needs an interactive search).

### Suggested additional names (clash status mostly [U]; check IPONZ, the app stores and domains before choosing)
- **Pīwakawaka / Fantail:** "fantail" is a common business name in NZ [U]. Pīwakawaka is distinctive and friendly, but long to type.
- **Kererū:** no news app found in searches [S, negative]. Distinctive, and the "wood pigeon" association is friendly.
- **Nor'wester:** a strongly Canterbury name (the Nor'west arch). Several Canterbury businesses use it [U].
- **Morning Tide:** generic; no clash checked [U].
- **Harbour:** very generic; many brands use it [U].
- **Korimako (bellbird) / The Bellbird:** a "song at dawn" fit for a morning digest; not checked [U].
- **Waimakariri Wire / Woodend Wire:** local and unlikely to clash, but too narrow if friends live elsewhere [U].

### Inferences
- **Kererū, Korimako/Bellbird and The Good Wire** look lowest-risk. Daylight and Southerly are usable for a private app but are crowded. Avoid Tūī (beer and travel giants) and Kākā (an existing NZ news brand).
- Domain availability (.nz/.app) was not checked. For a private app, a free `*.pages.dev` or `*.github.io` subdomain avoids the need for any domain.

### Gaps
- No IPONZ (class 9/38/41) searches were done.
- No Google Play checks were done.
- No domain availability checks were done.
- No checks were run for Pīwakawaka, Nor'wester, Morning Tide, Harbour or Korimako.
