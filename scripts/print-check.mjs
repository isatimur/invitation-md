// Prove the print layout: render every example in every theme as every print card
// on every size, print each to PDF in Chromium, and require the expected page count
// with text that fits at a readable size.
//   invitation  5x7 and A5: 1 page, or 2 with a back
//   save-the-date 4×6 in: 1 page
//   details     4×6 in and A6: 1 page
//   envelopes   DL and A7: one page per guest (examples with a CSV next to them)
// Run: npm run print-check [-- outDir]   (needs Playwright, see load-playwright.mjs)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright, openCard, countPdfPages } from './load-playwright.mjs';
import { renderInvitation, renderSaveTheDate, renderDetails, renderEnvelopes, hasBack } from '../skills/invitation-md/scripts/lib/render.mjs';
import { model } from '../skills/invitation-md/scripts/lib/model.mjs';
import { validate } from '../skills/invitation-md/scripts/lib/validate.mjs';
import { csvToRecipients } from '../skills/invitation-md/scripts/lib/csv.mjs';
import { SIZE_IDS, ENVELOPE_IDS } from '../skills/invitation-md/scripts/lib/sizes.mjs';
import { THEME_IDS } from '../skills/invitation-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exDir = path.join(root, 'examples');
const outDir = process.argv[2] || path.join(root, '.cache', 'print-check');
mkdirSync(outDir, { recursive: true });

// Below this the fit script has shrunk the text too far to read.
const MIN_SCALE = 0.7;

const examples = readdirSync(exDir).filter((f) => f.endsWith('.json')).sort();
if (!examples.length) throw new Error('no examples/*.json to check');

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const page = await browser.newPage();
let failures = 0;
let total = 0;
for (const file of examples) {
  const doc = JSON.parse(readFileSync(path.join(exDir, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exDir });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  const stem = path.basename(file, '.json');
  const csv = path.join(exDir, `${stem}.csv`);
  const guests = existsSync(csv) ? csvToRecipients(readFileSync(csv, 'utf8')) : null;
  const pagesInvite = hasBack(model(doc, { baseDir: exDir })) ? 2 : 1;
  const jobs = [];
  for (const theme of THEME_IDS) {
    for (const size of SIZE_IDS) {
      jobs.push([`invitation-${size}`, theme, renderInvitation(doc, { theme, size, baseDir: exDir }), pagesInvite]);
      jobs.push([`details-${size}`, theme, renderDetails(doc, { theme, size, baseDir: exDir }), 1]);
    }
    jobs.push(['save-the-date', theme, renderSaveTheDate(doc, { theme, baseDir: exDir }), 1]);
    if (guests) for (const envelope of ENVELOPE_IDS) jobs.push([`envelopes-${envelope}`, theme, renderEnvelopes(doc, guests, { theme, envelope }), guests.length]);
  }
  for (const [card, theme, html, expected] of jobs) {
    const name = `${stem}-${theme}-${card}`;
    const htmlFile = path.join(outDir, `${name}.html`);
    writeFileSync(htmlFile, html);
    await openCard(page, htmlFile);
    await page.emulateMedia({ media: 'print' });
    const fit = await page.evaluate(() => ({
      fit: document.documentElement.dataset.fit,
      scale: Math.min(...[...document.querySelectorAll('.card')].map((c) => Number(c.dataset.scale || 0))),
    }));
    const pdf = await page.pdf({ path: path.join(outDir, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
    await page.emulateMedia({ media: 'screen' });
    const pages = countPdfPages(pdf);
    const ok = pages === expected && fit.fit === 'ok' && fit.scale >= MIN_SCALE;
    total++;
    if (!ok) failures++;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${pages}/${expected} page${expected === 1 ? '' : 's'}, fit=${fit.fit}, scale=${fit.scale}`);
  }
}
await browser.close();
console.log(failures ? `${failures} of ${total} layouts failed` : `all ${total} layouts print on the expected pages at a readable size (PDFs in ${path.relative(root, outDir) || outDir})`);
process.exit(failures ? 1 : 0);
