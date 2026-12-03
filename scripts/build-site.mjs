// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<format>.html   every example in its own theme, in all four formats
//   site/shots/<theme>-{cover,inside,sheet,web}.jpg   screenshots of each theme's example
//   site/shots/booklet-sheet.jpg            the first imposed sheet, front, for the hero
//   site/sitemap.xml                        the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderAll } from '../skills/program-md/scripts/lib/render.mjs';
import { validate } from '../skills/program-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/program-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/program-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

// The example that shows each theme on the site.
const SHOWCASE = {
  concert: 'orchestra-concert',
  playbill: 'school-play',
  recital: 'school-recital',
  memorial: 'memorial-service',
  jazz: 'noite-de-jazz',
};

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const out = renderAll(doc, {});
  for (const [format, html] of Object.entries(out)) {
    const target = path.join(exDir, `${name}-${format}.html`);
    writeFileSync(target, html);
    pages.push(target);
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`].concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p)}</loc></url>`));
writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const shoot = async (el, name) => {
    await el.screenshot({ path: path.join(shotDir, name), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${name}`);
  };
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1.6 });
  for (const theme of THEME_IDS) {
    const name = SHOWCASE[theme];
    await openCard(page, path.join(exDir, `${name}-pages.html`));
    if ((await page.evaluate(() => document.documentElement.dataset.fit)) !== 'ok') throw new Error(`${name}: the text does not fit the page`);
    await shoot(await page.$('#page-1'), `${theme}-cover.jpg`);
    const inside = await page.evaluateHandle(() => [...document.querySelectorAll('.page-flow')].find((p) => p.querySelector('.entry')));
    await shoot(inside.asElement(), `${theme}-inside.jpg`);
    await openCard(page, path.join(exDir, `${name}-sheet.html`));
    await shoot(await page.$('.page-sheet'), `${theme}-sheet.jpg`);
    if (theme === 'concert') {
      await openCard(page, path.join(exDir, `${name}-booklet.html`));
      await shoot((await page.$$('.spread'))[0], 'booklet-sheet.jpg');
    }
  }
  await page.close();
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  for (const theme of THEME_IDS) {
    await phone.goto(pathToFileURL(path.join(exDir, `${SHOWCASE[theme]}-web.html`)).href, { waitUntil: 'networkidle' });
    await phone.evaluate(() => document.fonts.ready);
    await phone.screenshot({ path: path.join(shotDir, `${theme}-web.jpg`), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${theme}-web.jpg`);
    await phone.evaluate(() => document.querySelector('#order').scrollIntoView());
    await phone.evaluate(() => window.scrollBy(0, -56));
    await phone.screenshot({ path: path.join(shotDir, `${theme}-web-order.jpg`), type: 'jpeg', quality: 84 });
  }
  await browser.close();
}
