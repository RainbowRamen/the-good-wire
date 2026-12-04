# Putting The Good Wire online (one-time setup)

This takes about 45 minutes, once. You'll need two free accounts. Neither asks for a credit card, so nothing can be charged.

At the end you'll have:
- the app at an address like `https://the-good-wire.yourname.workers.dev`
- news fetched every hour automatically
- a refresh button that fetches the latest on demand

Claude Code can run every command below for you. Just say which step you're on. The only parts you must do yourself are creating accounts, signing in and copying secret tokens, because those involve your passwords.

> **On Windows:** type `npx.cmd` and `npm.cmd` (as shown below) rather than `npx` and `npm`. Windows PowerShell blocks the plain versions by default.

---

## 1. Create a GitHub account

GitHub stores the app's code and runs the hourly news fetch.

1. Go to <https://github.com/signup> and create a free account.
2. Create a new repository: click **+** (top right), then **New repository**.
   - Name: `the-good-wire`
   - Choose **Public**. GitHub's hourly runs are free and unlimited on public repositories. The code holds no passwords and no app address.
   - Leave everything else unticked and click **Create repository**.

## 2. Create a Cloudflare account

Cloudflare serves the app and stores the news.

1. Go to <https://dash.cloudflare.com/sign-up> and create a free account. Don't add a payment method.
2. In the left menu, open **Workers & Pages**. If it asks you to choose a `workers.dev` subdomain, pick one, such as your surname. It becomes part of the app's address.

## 3. Connect this computer to Cloudflare

In the project folder, run:

```powershell
npx.cmd wrangler login
```

A browser window opens. Click **Allow**.

## 4. Create the database

```powershell
npm.cmd run setup:cloudflare
```

This creates the database, saves its ID in `wrangler.toml` and sets up its tables. It is safe to run more than once.

## 5. Make a Cloudflare token for GitHub

GitHub needs its own key to save news into the database and publish the app.

1. In Cloudflare, click your profile icon (top right), then **My Profile**, **API Tokens**, **Create Token**.
2. Next to **Edit Cloudflare Workers**, click **Use template**.
3. Under **Permissions**, click **+ Add more** and add: **Account**, **D1**, **Edit**.
4. Under **Account Resources**, choose your account. Under **Zone Resources**, choose **All zones**.
5. Click **Continue to summary**, then **Create Token**. Copy the token: Cloudflare shows it only once.
6. Find your **Account ID**: in **Workers & Pages**, it is shown on the right of the overview page. Copy it too.

## 6. Give the tokens to GitHub

In your GitHub repository, open **Settings**, then **Secrets and variables**, **Actions**, **New repository secret**. Add two secrets:

| Name | Value |
|---|---|
| `CLOUDFLARE_API_TOKEN` | the token from step 5 |
| `CLOUDFLARE_ACCOUNT_ID` | your account ID |

## 7. Send the code to GitHub

Tell Claude Code: *"Push the project to my GitHub repository `<your-username>/the-good-wire`."* Claude will set up Git, make the first commit and push it, checking with you first.

GitHub then runs **Deploy** by itself, which tests the app and publishes it. Watch it under the **Actions** tab. A green tick means it worked. The app's address appears at the end of the log, next to `https://`.

## 8. Fetch the first news

In GitHub, open **Actions**, then **Fetch news**, **Run workflow**, **Run workflow**. It takes about 2 minutes. After that it runs by itself every hour, at about 17 minutes past.

## 9. Turn on the refresh button (optional but recommended)

The refresh button asks GitHub to fetch now. For that, the app needs a GitHub key that can only start the fetch job.

1. On GitHub, click your profile picture, then **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens**, **Generate new token**.
2. Name: `Good Wire refresh`. Expiration: the longest offered. Put a reminder in your calendar to renew it.
3. Repository access: **Only select repositories**, then `the-good-wire`.
4. Permissions: **Actions**, **Read and write**. Nothing else.
5. Click **Generate token** and copy it.
6. In the project folder, run the command below and paste the token when asked:

```powershell
npx.cmd wrangler secret put GITHUB_TOKEN
```

## 10. Share it

- Send the address to family and friends privately, for example by text or email. Don't post it publicly.
- **iPhone/iPad:** open it in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in Chrome, tap **⋮**, then **Add to Home screen** or **Install app**.
- **Computer:** Chrome and Edge show an install icon in the address bar.

---

## If something goes wrong

- **Deploy has a red cross:** click it, open the failed step, and paste the red text to Claude Code.
- **Fetch news has a red cross:** it fails only if more than half the feeds fail at once, which usually means a network problem; the next hourly run normally fixes it. A single broken feed never stops the rest. Check **Settings → Feed health** in the app.
- **Refresh says "unavailable":** step 9 hasn't been done, or the token has expired.
- **GitHub emails "scheduled workflow disabled":** GitHub pauses hourly jobs after 60 days without changes. A monthly "Keep alive" job prevents this. If it happens anyway, open **Actions → Fetch news** and click **Enable workflow**.
