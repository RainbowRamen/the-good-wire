# Checking it's still free

**Expected cost: NZ$0 a month.** Neither GitHub nor Cloudflare has a payment method attached, so nothing *can* be charged. If a free limit is ever reached, that part simply pauses until the limit resets. You will never get a bill.

## The free limits, and how much we use

| Service | Free limit | Expected use (about 30 people) | Where to check |
|---|---|---|---|
| Cloudflare database: reads | 5 million rows a day | about 0.5 million (10%) | App: **Settings → Feed health**. Cloudflare: **Storage & Databases → D1 → good-wire → Metrics** |
| Cloudflare database: writes | 100,000 rows a day | about 10,000–15,000 (10–15%) | Cloudflare: same Metrics page |
| Cloudflare database: storage | 500 MB | 50–100 MB (30 days of stories) | Cloudflare: D1 overview |
| Cloudflare server requests | 100,000 a day | a few thousand | Cloudflare: **Workers & Pages → the-good-wire → Metrics** |
| GitHub Actions (hourly fetch) | Unlimited on a public repository | about 1,000 minutes a month | GitHub: **Actions** tab |

Each time someone opens the app, it reads about 600 database rows. The read counter in **Settings → Feed health** turns orange at 60% of the daily limit. The limits reset at midnight UTC: 1 pm NZ time in summer, noon in winter.

## What happens if a limit is reached

- **Database reads or writes:** until the daily reset, the app says it couldn't load the news. Weather still shows, because it comes from elsewhere. Official emergency alerts still reach phones by Emergency Mobile Alert as usual. Nothing is charged.
- **Server requests:** the app doesn't load until the daily reset.
- **GitHub:** on a public repository, this won't happen.

## If it keeps happening

If the app regularly runs out (for example because many more people use it), there are two options:

1. **Fetch less often.** In `.github/workflows/fetch.yml`, change `'17 * * * *'` (hourly) to `'17 */2 * * *'` (every 2 hours). This roughly halves database writes. It doesn't change reads, which come from people opening the app.
2. **Cloudflare Workers Paid: US$5 a month (about NZ$9.30).** This raises the limits about 10 times over. It needs a card, and usage beyond the plan is charged per use, so set a billing notification in Cloudflare at NZ$15.

## Adding AI later

Version 1 uses no AI. If you add AI later, for summaries or better story grouping, use a **prepaid** credit of NZ$10 with auto-reload **off**. When the credit runs out, the app quietly falls back to its built-in rules. The expected cost is NZ$2–5.50 a month. See `reports/Step 2 architecture and hosting.md` for the comparison.
