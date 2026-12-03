// Prove the print layout: render every example in every theme on every paper, print each
// output to PDF in Chromium, and require the right page count and text that fits.
//   booklet  one PDF page per sheet side, so pageCount / 2
//   pages    one PDF page per booklet page
//   sheet    exactly one page
//   web      no sideways scroll at 390 px
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderBooklet, renderSheet, renderWeb } from '../skills/program-md/scripts/lib/render.mjs';
import { buildModel } from '../skills/program-md/scripts/lib/model.mjs';
import { validate } from '../skills/program-md/scripts/lib/validate.mjs';
import { PAPER_IDS } from '../skills/program-md/scripts/lib/papers.mjs';
import { THEME_IDS, THEMES } from '../skills/program-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk a page's text too far to read.
const MIN_SCALE = 0.8;

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
const report = (ok, label, detail) => {
  total++;
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${detail}`);
};

for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const stem = path.basename(file, '.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const m = buildModel(doc, { theme: THEMES[theme], paper });
      const cases = [
        ['booklet', renderBooklet(doc, { theme, paper }), m.sheets.length * 2],
        ['pages', renderBooklet(doc, { theme, paper, imposed: false }), m.pageCount],
        ['sheet', renderSheet(doc, { theme, paper }), 1],
      ];
      for (const [format, html, expected] of cases) {
        const name = `${stem}-${theme}-${paper}-${format}`;
        const target = path.join(outDir, `${name}.html`);
        writeFileSync(target, html);
        await openCard(page, target);
        await page.emulateMedia({ media: 'print' });
        const fit = await page.evaluate(() => ({
          fit: document.documentElement.dataset.fit,
          scale: Math.min(...[...document.querySelectorAll('.page')].map((p) => Number(p.dataset.scale || 1))),
        }));
        const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
        await page.emulateMedia({ media: 'screen' });
        const pages = countPdfPages(pdf);
        report(pages === expected && fit.fit === 'ok' && fit.scale >= MIN_SCALE, name, `${pages} page${pages === 1 ? '' : 's'} (want ${expected}), fit=${fit.fit}, smallest scale=${fit.scale}`);
      }
    }
    // The phone page does not depend on paper: check it once per theme.
    const name = `${stem}-${theme}-web`;
    const target = path.join(outDir, `${name}.html`);
    writeFileSync(target, renderWeb(doc, { theme }));
    await page.setViewportSize({ width: 390, height: 844 });
    await openCard(page, target);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.setViewportSize({ width: 1280, height: 720 });
    report(over <= 0, name, `sideways overflow at 390 px: ${over}px`);
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print at the right page count and a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
