# Step 2: Architecture and hosting proposal

*5 December 2026. Builds on the approved step 1 defaults: the app stays private and unlisted, version 1 has no AI, the name is The Good Wire, news is fetched hourly and alerts every 15 minutes. Costs use NZ$1.86 to the US dollar, the highest rate we saw this week, so real costs may be about 8% lower.*

## In one paragraph

I recommend **Option A: free hosting on GitHub plus Cloudflare, NZ$0 a month.** Every hour, a small robot on GitHub reads about 150 news feeds, tidies the stories and stores them in a free Cloudflare database. Cloudflare serves the app to your family's phones and computers and checks the official alert feeds every 15 minutes. Neither account has a credit card attached, so **nothing can ever be charged**: the hard spending cap is NZ$0. If the free limits ever pinch, the fallback is Cloudflare's paid plan at about **NZ$9.30 a month**, with almost no other changes. Version 1 sorts stories with written rules rather than AI. AI can be added later for about **NZ$2–5.50 a month, under a NZ$10 prepaid cap**.

## How it works

```
 Every hour (GitHub, free)                     Cloudflare (free)                     Your family's devices
 ┌───────────────────────────┐   stories   ┌──────────────────────────────┐   app   ┌──────────────────────────┐
 │ Read ~150 RSS feeds       │ ──────────▶ │ Story database (30 days)     │ ──────▶ │ The Good Wire app        │
 │ Drop paywalled items      │             │ Serves the app + search      │         │ (installed on home       │
 │ Sort into sections        │             │ Every 15 min: MetService,    │         │  screen, light/dark)     │
 │ Tag good news / calm      │             │ Civil Defence, NZTA, GeoNet  │         │ Your settings saved on   │
 │ Group duplicate stories   │             │ alerts                       │         │ each device, no login    │
 │ Delete stories > 30 days  │             └──────────────────────────────┘         │ Weather from Open-Meteo  │
 └───────────────────────────┘                     ▲  refresh button                └──────────────────────────┘
          ▲                                        │  (asks GitHub to fetch now)
          └────────────────────────────────────────┘
```

**The pieces, in plain terms**

1. **Source list.** One editable file, `sources.yaml`, lists every outlet with its feed address, region, type, paywall rule, lean, lean note, and an on/off switch. To add a source or change a lean, you edit this file (Claude Code can do it for you).
2. **The fetcher**, a GitHub Actions job running hourly at 17 minutes past. It reads each feed politely: it identifies itself honestly, skips feeds that haven't changed, and obeys robots.txt and crawl delays. Then it:
   - keeps only the headline, a snippet of up to about 30 words, the thumbnail address, outlet, time and link;
   - removes paywalled items (Herald `/premium/`, ODT `PREMIUM`, BusinessDesk) and labels The Press and The Post "may need subscription";
   - sorts stories into sections: Home, Local, Opinion, Interests, Australia, World and Good news;
   - scores each story for good news, distressing content and celebrity/entertainment, using word lists and the source's type;
   - groups stories about the same event (matching similar headlines from the same day) and puts the free version first;
   - writes a short morning digest built from the top grouped stories;
   - records which feeds failed or have gone quiet. **A broken feed is skipped and never stops the rest.**
3. **The store and server**, a Cloudflare Worker with a free D1 database. It:
   - holds 30 days of stories, about 50–100 MB against a 500 MB free limit;
   - serves the app and runs search;
   - reads the MetService, Civil Defence (Emergency Mobile Alert) and GeoNet feeds every 15 minutes, plus NZTA highway closures;
   - matches each warning to your town's map position.
4. **The app** is an installable web app (a PWA) that follows Apple's design guidelines and the device's light or dark setting. Everything personal is saved on the device: your region, muted topics and outlets, lean filter, good-news slider, calm mode and saved stories. Saved stories are kept on the device in full, so they survive the 30-day clean-out. Weather comes straight from Open-Meteo and is cached for 30 minutes.
5. **The refresh button** asks GitHub to fetch now. A fetch takes about 2 minutes, and it is limited to once every 10 minutes for everyone combined, so a busy thumb can't overrun the free limits. The app shows "Updated 10:17 am" at the top.
6. **Privacy:** the address is unlisted and hidden from search engines, with no ads, no logins and no tracking. Outlet names appear as text, not logos.

**Technology:** TypeScript throughout. The app is built with Svelte, which produces small, fast pages. Tests use Vitest for logic and Playwright for screens on phone and desktop sizes. All of it is common and well documented, so Claude Code can maintain it easily.

## Hosting compared

| | **A. Free: GitHub + Cloudflare** (recommended) | **B. Low-cost cloud: Cloudflare paid** | **B2. Low-cost cloud: Hetzner server** | **C. Home: Raspberry Pi 5** |
|---|---|---|---|---|
| Monthly cost | **NZ$0** | **≈ NZ$9.30** (US$5) | ≈ NZ$12–14 (€5.99 + tax) | ≈ NZ$1–2.30 power |
| Up-front cost | none | none | none | ≈ NZ$309 (4 GB kit) |
| Hard spending cap | **Yes, NZ$0: no card on file**; limits just pause | Fixed fee; usage beyond the plan is billed per use, so set alerts | Fixed fee | Fixed |
| News every hour | Yes, but GitHub can start runs 10–30 min late | Yes, on time | Yes | Yes |
| Alerts every 15 min | Yes, on Cloudflare's scheduler | Yes, more headroom | Yes | Yes, unless home power or internet is down |
| Your maintenance | Almost none | Almost none | **Security updates, backups, server care** | **Same as B2, plus SD cards, power cuts and router issues** |
| Works in a Canterbury power cut or outage | Yes (cloud) | Yes | Yes | **No, which is exactly when alerts matter** |
| Main risk | Free-tier limits change; GitHub turns off schedules after 60 quiet days | Small ongoing bill | Server security falls to you | Reliability and security fall to you |

**Why A.** It costs nothing, can't run up a bill, needs no server care, and keeps working when Woodend loses power. It also moves to B by switching one plan, with no rebuild.

**The free limits checked, with headroom:**
- **Database:** Cloudflare D1 free allows 5 million rows read a day, 100,000 written and 500 MB per database. We expect about 2,000 new stories a day (2%) and 50–100 MB stored (10–20%). Since 1 September 2026, going over the daily limits makes queries fail until midnight UTC, so the app keeps its own usage well below them. [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 enforcement notice](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/)
- **Workers:** free allows 100,000 requests a day, and 30 people use a few thousand. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- **Workers processing time:** free allows only 10 ms of processing per run. That is too little to read 150 feeds, which is why the hourly fetch runs on GitHub. It is enough for the small alert feeds. If the alert check ever hits the limit, that check moves to GitHub too, or we take option B.
- **GitHub Actions:** an hourly run of 1–2 minutes uses 720–1,440 minutes a month. That is unlimited and free on a public code repository, and fits inside 2,000 minutes on a private one. Refresh-button runs leave a private repository with a thin margin.
- **GitHub's 60-day rule:** schedules on public repositories switch off after 60 days without activity. The fetcher commits a small weekly feed-health report to keep the repository active, and the report doubles as your health check.

## AI compared

| | **No AI** (version 1, approved) | **Low-cost AI** (later, optional) |
|---|---|---|
| Sorting into sections and topics | Section feeds plus word lists | Better at stories that don't fit the word lists |
| Good news and distressing scoring | Word lists (VADER-style sentiment) plus trusted good-news sources | Noticeably better judgement; fewer false alarms |
| Grouping duplicate coverage | Headline similarity within the same day | Better with differently worded headlines |
| Morning digest | Top 5 grouped headlines, one line each | A short written summary, built from headlines and snippets only |
| What AI sees | Nothing | Headline and snippet only; Guardian and NYT text excluded because of their terms |
| Monthly cost (≈3,000 stories a day) | **NZ$0** | GPT-5-nano ≈ **NZ$2.60**, Gemini 2.5 Flash-Lite ≈ **NZ$3.90**, Claude Haiku 5.5 ≈ **NZ$4.20–5.50**. Half that if results can wait up to a few hours, but hourly updates want standard pricing |
| Hard cap | n/a | **NZ$10 of prepaid credit with auto-reload off.** When it runs out, the app quietly falls back to the no-AI rules. Google Cloud budgets only send alerts and don't stop spending, so Google needs extra care |

Notes: prices are from the providers' pricing pages on 5 December 2026, and the estimate sends 20–50 stories per request. Gemini's free tier would cost NZ$0, but Google uses free-tier content to improve its products. The code will have a plug-in point for AI from day one, so adding it later changes nothing else.

## Risks for this step

1. **GitHub delays**, typically 10–30 minutes. That is acceptable for news, so news stays on GitHub and alerts run on Cloudflare's own scheduler.
2. **Free tiers can change.** Cloudflare began enforcing D1 limits in September 2026. Mitigation: the app's own usage counter and the one-step move to the paid plan (≈NZ$9.30).
3. **Two accounts to look after.** You'll need free GitHub and Cloudflare accounts. You create them (I can't create accounts for you), and I'll walk you through each click and the one access key that links them.
4. **Public code repository.** Anyone could read the code and `sources.yaml`, including our lean notes, but not the app's address, any keys or the stories. A private repository avoids this at the cost of a thinner minutes margin.

## Questions (recommended answer first)

1. **Hosting:** Option A, GitHub plus Cloudflare at NZ$0, with the paid plan as fallback? → **Yes.**
2. **Code repository: public or private?** → **Public**, for unlimited free minutes. It holds no secrets and no app address. Choose private if you'd rather nobody could see the lean notes.
3. **Web address:** a free Cloudflare address (e.g. `thegoodwire.<yourname>.workers.dev`) or your own domain, about NZ$30–40 a year for a `.nz`? → **Free address for now**; a domain can be added any time.
4. **Accounts:** set up GitHub and Cloudflare when we reach step 4, with me guiding you? → **Yes.**
