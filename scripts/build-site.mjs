// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html     every example's invitation in every theme
//   site/examples/<example>-<card>.html      the other cards in the example's own theme
//   site/shots/<theme>.jpg                    the invitation front of the example that uses that theme
//   site/shots/<example>-<card>.jpg           fronts, save-the-dates, details, envelopes, RSVP pages
//   site/sitemap.xml                          the home page plus every example page
// Run: npm run site            (shots need Playwright; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderInvitation, renderSaveTheDate, renderDetails, renderEnvelopes } from '../skills/invitation-md/scripts/lib/render.mjs';
import { renderRsvp } from '../skills/invitation-md/scripts/lib/rsvp.mjs';
import { validate } from '../skills/invitation-md/scripts/lib/validate.mjs';
import { csvToRecipients } from '../skills/invitation-md/scripts/lib/csv.mjs';
import { THEME_IDS } from '../skills/invitation-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/invitation-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exSrc = path.join(root, 'examples');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(exSrc).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const docs = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(exSrc, file), 'utf8'));
  const { errors } = validate(doc, { baseDir: exSrc });
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  const opts = { baseDir: exSrc };
  const add = (key, html, card) => {
    const out = path.join(exDir, `${name}-${key}.html`);
    writeFileSync(out, html);
    pages.push({ out, name, key, card });
  };
  for (const theme of THEME_IDS) add(theme, renderInvitation(doc, { ...opts, theme }), 'invitation');
  add('save-the-date', renderSaveTheDate(doc, opts), 'save-the-date');
  add('details', renderDetails(doc, opts), 'details');
  add('rsvp', renderRsvp(doc, opts), 'rsvp');
  const csv = path.join(exSrc, `${name}.csv`);
  if (existsSync(csv)) add('envelopes', renderEnvelopes(doc, csvToRecipients(readFileSync(csv, 'utf8')), opts), 'envelopes');
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { loadPlaywright, openCard } = await import('./load-playwright.mjs');
  const { chromium } = loadPlaywright();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 2 });
  const shoot = async (p, target) => {
    await openCard(page, p.out);
    const fit = await page.evaluate(() => document.documentElement.dataset.fit);
    if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
    await (await page.$('.card')).screenshot({ path: path.join(shotDir, target), type: 'jpeg', quality: 84 });
    console.log(`shot site/shots/${target}`);
  };
  for (const p of pages) {
    const own = docs[p.name].theme;
    if (p.card === 'invitation' && p.key === own) {
      await shoot(p, `${p.name}-invitation.jpg`);
      if (!existsSync(path.join(shotDir, `${own}.jpg`))) await shoot(p, `${own}.jpg`);
    } else if (['save-the-date', 'details', 'envelopes'].includes(p.card)) {
      await shoot(p, `${p.name}-${p.card}.jpg`);
    }
  }
  for (const theme of THEME_IDS) if (!existsSync(path.join(shotDir, `${theme}.jpg`))) throw new Error(`no example uses the ${theme} theme`);
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  for (const p of pages.filter((x) => x.card === 'rsvp')) {
    await phone.goto(`file://${p.out}`, { waitUntil: 'networkidle' });
    await phone.evaluate(() => document.fonts.ready);
    await phone.screenshot({ path: path.join(shotDir, `${p.name}-rsvp.jpg`), type: 'jpeg', quality: 84, clip: { x: 0, y: 0, width: 390, height: 844 } });
    console.log(`shot site/shots/${p.name}-rsvp.jpg`);
  }
  await browser.close();
}
