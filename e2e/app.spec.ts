// End-to-end checks of the app in a real browser, at phone (390px) and desktop (1440px) widths.
// The server is replaced with made-up stories so the tests never touch real news sites.
import { openMeteoSample } from '../tests/fixtures/open-meteo.ts';
import { test, expect, type Page } from '@playwright/test';
import type { Alert, Story } from '../src/shared/types.ts';

const now = Date.now();
let n = 0;
function story(over: Partial<Story>): Story {
  n++;
  return {
    id: 'e' + n, url: `https://example.co.nz/story/${n}`, title: `Story ${n}`, snippet: 'A short summary of the story for testing.', image: null,
    outlet: 'rnz', published: now - n * 600_000, section: 'nz', topic: null, regions: [], categories: [], paywall: 'free',
    good: 0.3, distress: 0, celeb: false, ...over,
  };
}

const nz = [
  story({ title: 'Government announces new rail funding for Canterbury', outlet: 'rnz' }),
  story({ title: 'Government announces rail funding boost for Canterbury region', outlet: 'stuff' }),
  story({ title: 'Reserve Bank holds the official cash rate', outlet: '1news' }),
  story({ title: 'Wellington water pipes repair plan approved', outlet: 'nzherald' }),
  story({ title: 'Rugby: All Blacks name squad for spring tour', outlet: 'newstalkzb', categories: ['sport'] }),
  story({ title: 'Press subscription story about the council budget', outlet: 'thepress', paywall: 'maybe' }),
];
const local = [
  story({ title: 'Kaiapoi river walkway reopens after repairs', outlet: 'stuff', section: 'local', regions: ['canterbury', 'waimakariri'] }),
  story({ title: 'Rangiora library opens new maker space', outlet: 'rnz', section: 'local', regions: ['canterbury', 'waimakariri'], good: 0.8 }),
];
const goodnews = [
  story({ title: 'Kākāpō breeding season smashes records', outlet: 'gnn', section: 'goodnews', good: 0.95 }),
  story({ title: 'Community garden feeds hundreds of families', outlet: 'cheerful', section: 'goodnews', good: 0.9 }),
];
const world = [
  story({ title: 'Leaders meet for climate summit', outlet: 'bbc', section: 'world', region: undefined } as Partial<Story>),
  story({ title: 'Scientists map the deep ocean floor', outlet: 'guardian', section: 'world' }),
];
const australia = [story({ title: 'Sydney ferry strike called off', outlet: 'abc', section: 'australia' })];
const interests = [
  story({ title: 'New robot arm learns to fold laundry', outlet: 'ieee', section: 'interests', topic: 'ai' }),
  story({ title: 'Indie game about lighthouse keepers tops charts', outlet: 'rps', section: 'interests', topic: 'indie' }),
];
const opinion = [
  story({ title: 'Why the rail announcement matters', outlet: 'kiwiblog', section: 'opinion' }),
  story({ title: 'The rail plan leaves the regions behind', outlet: 'thestandard', section: 'opinion' }),
];
const reads = [story({ title: 'The quiet history of the lighthouse', outlet: 'aeon', section: 'reads' })];

const status = { lastUpdated: now - 20 * 60_000, feedsOk: 103, feedsTotal: 104, refreshAvailableAt: 0 };

// A heavy rain warning drawn around Woodend (lat -43.32, lon 172.66).
const alert: Alert = {
  id: 'a1', kind: 'weather', level: 'orange', title: 'Heavy Rain Warning - Orange', description: 'Heavy rain expected in North Canterbury.',
  issuer: 'MetService', url: 'https://www.metservice.com/warnings/home', onset: now - 3600_000, expires: now + 6 * 3600_000,
  area: 'Canterbury Plains', polygons: [[[-43.0, 172.3], [-43.0, 173.0], [-43.6, 173.0], [-43.6, 172.3]]], point: null, regions: ['canterbury'], updated: now,
};

async function mockApi(page: Page, opts: { alerts?: Alert[] } = {}) {
  await page.route('**/api/**', async (route) => {
    const u = new URL(route.request().url());
    const json = (body: unknown) => route.fulfill({ json: body });
    switch (u.pathname) {
      case '/api/home': return json({ nz, world, australia, goodnews, interests, opinion, reads, local, status });
      case '/api/status': return json(status);
      case '/api/alerts': return json({ alerts: opts.alerts ?? [alert] });
      case '/api/search': return json({ stories: [...nz, ...local].filter((s) => s.title.toLowerCase().includes((u.searchParams.get('q') ?? '').toLowerCase())) });
      case '/api/feeds': return json({ feeds: [{ url: 'https://rnz.co.nz/rss', outlet: 'rnz', ok: true, status: 200, error: null, items: 20, newest: now, checked: now }] });
      case '/api/stories': {
        const sec = u.searchParams.get('section');
        const all: Record<string, Story[]> = { nz, local, goodnews, world, australia, interests, opinion, reads };
        return json({ stories: all[sec ?? 'nz'] ?? [] });
      }
      case '/api/refresh': return json({ ...status, result: 'recent' });
    }
    return route.fulfill({ status: 404, json: { error: 'not found' } });
  });
  // Weather comes straight from Open-Meteo in the browser; answer it here too.
  await page.route('https://api.open-meteo.com/**', (route) => route.fulfill({ json: openMeteoSample() }));
  await page.route('https://geocoding-api.open-meteo.com/**', (route) => route.fulfill({ json: { results: [
    { id: 2186280, name: 'Kaiapoi', latitude: -43.3833, longitude: 172.65, country_code: 'NZ', admin1: 'Canterbury', admin2: 'Waimakariri District' },
  ] } }));
  // Skip the first-run welcome card unless a test wants it.
  await page.addInitScript(() => { if (!sessionStorage.getItem('keep-welcome')) localStorage.setItem('gw.welcomed', 'true'); });
}

async function noSideScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'page should not scroll sideways').toBeLessThanOrEqual(1);
}

test.beforeEach(async ({ page }) => { await mockApi(page); });

test('Today shows the top stories, digest, weather and alert banner', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Top in New Zealand' })).toBeVisible();
  await expect(page.getByText('Reserve Bank holds the official cash rate').first()).toBeVisible();
  await expect(page.getByText('Heavy Rain Warning').first()).toBeVisible();
  await expect(page.getByText(/17°/).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Good news corner' }).first()).toBeVisible();
  await expect(page.getByText(/Updated/).first()).toBeVisible();
  await noSideScroll(page);
});

test('the same story from two outlets is grouped', async ({ page }) => {
  await page.goto('/#/nz');
  await expect(page.getByRole('button', { name: /Covered by 1 more source/ }).first()).toBeVisible();
});

test('Today shows each story once (digest stories are not repeated below)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Reserve Bank holds the official cash rate/ })).toHaveCount(1);
});

test('removing a saved story can be undone', async ({ page }) => {
  await page.goto('/#/nz');
  await page.getByRole('button', { name: /More options for: Reserve Bank/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await page.keyboard.press('Escape');
  await page.goto('/#/saved');
  await page.getByRole('button', { name: /Remove .* from Saved/ }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('link', { name: /Reserve Bank holds the official cash rate/ })).toBeVisible();
});

test('paywall-only stories are hidden by default, and shown labelled when the setting is off', async ({ page }) => {
  await page.goto('/#/nz');
  await expect(page.getByRole('link', { name: /Press subscription story/ })).toHaveCount(0);
  await page.goto('/#/settings');
  await page.getByRole('switch', { name: /Hide stories that may need a subscription/ }).click();
  await page.goto('/#/nz');
  await expect(page.getByRole('link', { name: /Press subscription story/ })).toBeVisible();
  await expect(page.getByText(/May need subscription/).first()).toBeVisible();
});

test('the weather pill opens the full forecast: now, 24 hours and 10 days', async ({ page }) => {
  await page.goto('/#/today');
  await page.getByRole('link', { name: /Open the full forecast|Full forecast/ }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/#\/weather/);
  await expect(page.getByRole('heading', { name: 'Weather', level: 1 })).toBeVisible();
  await expect(page.getByText('Next 24 hours')).toBeVisible();
  await expect(page.locator('.hours li')).toHaveCount(24);
  await expect(page.locator('.days li')).toHaveCount(10);
  await expect(page.getByText('Very high (9)')).toBeVisible();
  await expect(page.getByText('5:43 am')).toBeVisible();
  await noSideScroll(page);
});

test('the weather page rates activities and opens each day', async ({ page }) => {
  await page.goto('/#/weather');
  await expect(page.getByRole('heading', { name: 'Good for getting outside' })).toBeVisible();
  await expect(page.getByText('Cycling').first()).toBeVisible();
  const day = page.locator('details').nth(3);
  await day.locator('summary').click();
  await expect(day.getByRole('heading', { name: 'Hour by hour' })).toBeVisible();
  await expect(day.getByText('Feels like')).toBeVisible();
  await expect(day.getByText('Gardening')).toBeVisible();
  await day.locator('summary').press('Enter');
  await expect(day.getByRole('heading', { name: 'Hour by hour' })).toBeHidden();
  await noSideScroll(page);
});

test('the weather page checks, saves and sets other NZ places', async ({ page }) => {
  await page.goto('/#/weather');
  await page.getByRole('searchbox', { name: /Check another place/ }).fill('Kaiapoi');
  await page.getByRole('button', { name: /Kaiapoi/ }).click();
  await expect(page.getByText('Kaiapoi, Waimakariri District, Canterbury')).toBeVisible();
  await page.getByRole('button', { name: 'Save to my places' }).click();
  await expect(page.getByRole('button', { name: 'Remove Kaiapoi from your places' })).toBeVisible();
  await page.getByRole('button', { name: 'Make this my home spot' }).click();
  await expect(page.getByText('Kaiapoi (your home spot)')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Kaiapoi (your home spot)')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove Kaiapoi from your places' })).toBeVisible();
  await noSideScroll(page);
});

test('every page loads without sideways scrolling', async ({ page }) => {
  for (const r of ['weather', 'today', 'local', 'browse', 'nz', 'opinion', 'interests', 'australia', 'world', 'good', 'saved', 'search', 'settings', 'sources', 'feeds']) {
    await page.goto('/#/' + r);
    await expect(page.locator('main h1').first()).toBeVisible();
    await noSideScroll(page);
  }
});

test('Opinion shows outlet lean labels', async ({ page }) => {
  await page.goto('/#/opinion');
  await expect(page.getByText('Why the rail announcement matters')).toBeVisible();
  await expect(page.getByText('Right', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Left', { exact: true }).first()).toBeVisible();
});

test('saving a story puts it in Saved, and it stays after reload', async ({ page }) => {
  await page.goto('/#/nz');
  await page.getByRole('button', { name: /More options for: Reserve Bank/ }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click();
  await page.goto('/#/saved');
  await expect(page.getByRole('link', { name: /Reserve Bank holds the official cash rate/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('link', { name: /Reserve Bank holds the official cash rate/ })).toBeVisible();
});

test('muting a topic hides those stories', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByRole('button', { name: 'Sport', exact: true }).click();
  await page.goto('/#/nz');
  await expect(page.getByRole('link', { name: /Reserve Bank holds the official cash rate/ })).toBeVisible();
  await expect(page.getByText('All Blacks name squad')).toHaveCount(0);
});

test('settings are kept on this device', async ({ page }) => {
  await page.goto('/#/settings');
  const calm = page.getByRole('switch', { name: /Calm mode/ });
  await calm.check();
  await page.reload();
  await expect(page.getByRole('switch', { name: /Calm mode/ })).toBeChecked();
});

test('search finds stories', async ({ page }) => {
  await page.goto('/#/search');
  await page.getByRole('searchbox').fill('kaiapoi');
  await expect(page.getByText('Kaiapoi river walkway reopens after repairs')).toBeVisible();
});

test('local page uses the chosen town', async ({ page }) => {
  await page.goto('/#/local');
  await expect(page.getByText('Kaiapoi river walkway reopens after repairs')).toBeVisible();
});

test('first visit asks for a town', async ({ page }) => {
  await page.addInitScript(() => { sessionStorage.setItem('keep-welcome', '1'); localStorage.removeItem('gw.welcomed'); });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Where are you/ })).toBeVisible();
});

test('a failing server shows a friendly message', async ({ page }) => {
  await page.route('**/api/home*', (route) => route.fulfill({ status: 500, body: 'oops' }));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
});

test('screenshots of each main page', async ({ page }, info) => {
  for (const r of ['today', 'local', 'opinion', 'interests', 'good', 'settings']) {
    await page.goto('/#/' + r);
    await page.waitForTimeout(300);
    await page.screenshot({ path: `screenshots/${info.project.name}-${r}.png`, fullPage: false });
  }
});
