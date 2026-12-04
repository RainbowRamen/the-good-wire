# Running The Good Wire

## Everyday: is it working?

Open the app. Under the page title it says **Updated 10:17 am** or similar. If that time is within the last 2 hours, all is well.

For more detail, open **Settings → Feed health**:
- **Free database use today:** how much of Cloudflare's free daily allowance has been used. See [checking-costs.md](checking-costs.md).
- **Needs attention:** feeds that failed at the last fetch, or that have had nothing new for 14 days. One broken feed never stops the others. If a feed stays broken for days, the outlet has probably moved its feed. See [adding-sources.md](adding-sources.md).
- **Working:** every other feed, with the time of its newest story.

You can also see every hourly run in GitHub under **Actions → Fetch news**.

## The refresh button

Tap **Updated …** at the top of any page. The app asks GitHub to fetch now; new stories appear 2–3 minutes later. To protect the free limits, a refresh can only happen once every 10 minutes for everyone combined. If someone has just refreshed, the app says so.

## Running it on this computer

Useful for trying out changes before they go online. Open two terminals in the project folder.

**First time only:**

```powershell
npm.cmd install
```

```powershell
npm.cmd run db:local
```

**Get some news into the local copy** (takes about a minute):

```powershell
npm.cmd run fetch:local
```

**Terminal 1:** the server:

```powershell
npm.cmd run build; npm.cmd run dev:server
```

Then open <http://localhost:8787>.

**Terminal 2** (optional): check the official alerts once:

```powershell
npm.cmd run alerts:local
```

To work on the look of the app with instant updates, also run `npm.cmd run dev:app` and open <http://localhost:5173>.

## Running the tests

```powershell
npm.cmd test
```

This runs 66 checks of the fetching, sorting, paywall rules, alerts and server.

```powershell
npm.cmd run e2e
```

This opens the app in a hidden browser at phone width (390 px) and desktop width (1440 px). It checks every page and saves screenshots in the `screenshots` folder. It uses made-up stories, so it never contacts news sites.

```powershell
npm.cmd run check
```

This checks the code for mistakes.

## Publishing a change

Every change pushed to GitHub's `main` branch is tested and published automatically by the **Deploy** job. If the tests fail, nothing is published and the old version keeps running.

## Where things live

| Folder or file | What it is |
|---|---|
| `sources.yaml` | **The source list.** The only file you need to edit for sources and leans |
| `src/app` | The app people see |
| `src/worker` | The Cloudflare server: answers the app and checks alerts every 15 minutes |
| `src/fetcher` | The hourly news fetch that runs on GitHub |
| `src/shared` | Rules shared by all three: good-news scoring, grouping, ranking, places |
| `.github/workflows` | The GitHub jobs: hourly fetch, deploy, monthly keep-alive |
| `docs` | These guides |

## A note on OneDrive

This project sits inside your OneDrive Desktop folder. That works, but OneDrive will keep syncing the large `node_modules` folder (tens of thousands of small files). If OneDrive gets slow or shows sync conflicts, move the project to a folder outside OneDrive, such as `C:\Projects\NZ_news_app`. Nothing else needs changing. The real copy of the code lives on GitHub once it's deployed.
