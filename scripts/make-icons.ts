// Makes the PNG app icons from public/icon.svg using Playwright's browser. Run: node scripts/make-icons.ts
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const svg = readFileSync('public/icon.svg', 'utf8');
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['apple-touch-icon.png', 180, 0]] as const) {
  await page.setViewportSize({ width: size, height: size });
  // Apple adds its own rounded corners, so the touch icon is drawn square.
  const body = name.startsWith('apple') ? svg.replace('rx="112"', 'rx="0"') : svg;
  await page.setContent(`<html><body style="margin:0;padding:${pad}px">${body.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
  await page.screenshot({ path: `public/${name}`, omitBackground: true });
}
await browser.close();
console.log('Icons written to public/.');
