// Render the print outputs to self-contained HTML files:
//   invitation (front, plus a back when there is a schedule, notes, a map or a photo),
//   save-the-date postcard, details card, and an envelope sheet (one page per guest).
// Every file is print-ready: @page matches the card, and a small inline script
// shrinks the type until each card's text fits (data-fit="ok" on <html>).

import { esc, hasArabic, notesToHtml } from './text.mjs';
import { SIZES, DEFAULT_SIZE, POSTCARD, ENVELOPES, DEFAULT_ENVELOPE, scaleFor } from './sizes.mjs';
import { model, guestLines } from './model.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';

export const OUTPUTS = ['invitation', 'save-the-date', 'details', 'envelopes', 'rsvp'];

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9dbd6;min-height:100vh;display:flex;flex-wrap:wrap;gap:40px;justify-content:center;align-items:flex-start;padding:40px 16px}
.card{position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;--u:calc(var(--k) * 1mm);
  font-size:calc(var(--k) * var(--scale, 1) * 10pt);box-shadow:0 1px 2px rgba(0,0,0,.08),0 18px 40px rgba(0,0,0,.16);overflow-wrap:break-word;hyphens:manual}
.card>.art{position:absolute;inset:0;pointer-events:none}
.card>.art>svg{position:absolute;overflow:visible}
.card>.art>svg.full{inset:0;width:100%;height:100%}
.card .fit{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.card .fit>.in{margin-block:auto;width:100%}
.card .datebig,.card .ageline:empty{display:none}
.card .names span{display:inline-block}
.card p,.card h1,.card h2{text-wrap:balance}
.card .mono svg{display:block;width:100%;height:100%;overflow:visible}
.card ol,.card ul{list-style:none}
.card .photo{overflow:hidden}
.card .photo img{display:block;width:100%;height:100%;object-fit:cover}
html[dir=rtl] .card *{letter-spacing:0!important}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#4f5358;font-weight:400}
@media print{
  html,body{width:var(--page-w);height:var(--page-h)}
  body{background:none;padding:0;display:block;min-height:0}
  .card{box-shadow:none;break-after:page;page-break-after:always}
  .card:last-child{break-after:auto;page-break-after:auto}
}`;

// Shrink each card's type in small steps until every .fit area holds its text.
// Runs again after web fonts load and before printing. Sets data-fit on <html>.
export const FIT_SCRIPT = `(function(){function over(c){var f=c.querySelectorAll('.fit');for(var i=0;i<f.length;i++){if(f[i].scrollHeight>f[i].clientHeight+1||f[i].scrollWidth>f[i].clientWidth+1)return true;}return false;}
function fit(){var bad=0;document.querySelectorAll('.card').forEach(function(c){var s=1;c.style.setProperty('--scale','1');while(over(c)&&s>0.52){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(over(c))bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

export function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pick(table, id, what) {
  if (!table[id]) throw new Error(`unknown ${what} "${id}"; use one of: ${Object.keys(table).join(', ')}`);
  return table[id];
}

/** Google Fonts link for the themes, plus Arabic faces when the text needs them. */
export function fontLink(themes, arabic) {
  const families = [...new Set(themes.flatMap((t) => [...(t.fonts || []), ...(arabic ? t.arabicFonts || [] : [])]))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const p = (cls, text) => (text ? `<p class="${cls}" dir="auto">${esc(text)}</p>` : '');
const addr = (list, cls = 'addr') => (list.length ? `<p class="${cls}" dir="auto">${list.map(esc).join('<br>')}</p>` : '');

function namesHtml(m, tag = 'h1') {
  const parts = [];
  m.names.forEach((n, i) => {
    if (i > 0) parts.push(i === m.names.length - 1 ? `<span class="amp">${esc(m.and)}</span>` : '<span class="comma">,</span>');
    parts.push(`<span class="name">${esc(n)}</span>`);
  });
  const longest = Math.max(0, ...m.names.map((n) => [...n].length));
  const len = longest <= 6 ? ' n-short' : longest > 16 ? ' n-long' : '';
  return `<${tag} class="names${len}" dir="auto">${parts.join(' ')}</${tag}>`;
}

function datebig(m) {
  if (!m.parts) return '';
  const x = m.parts;
  const span = { day: `<span class="d">${esc(x.day)}</span>`, month: `<span class="m">${esc(x.month)}</span>`, year: `<span class="y">${esc(x.year.slice(-2))}</span>` };
  const order = x.order && x.order.length === 3 ? x.order : ['day', 'month', 'year'];
  return `<p class="datebig" dir="ltr">${order.map((k) => span[k]).join('')}</p>`;
}

function cardOpen(kind, cls, theme, box, extra = '') {
  const k = scaleFor(kind, box).toFixed(4);
  return `<article class="card ${cls} theme-${theme.id}${extra}" style="--w:${box.w}mm;--h:${box.h}mm;--k:${k}">`;
}

const art = (theme, kind, m) => `<div class="art" aria-hidden="true">${theme.art.frame(kind, m)}</div>`;
const mono = (theme, m, cls = 'mono') => `<div class="${cls}" aria-hidden="true">${theme.art.monogram(m)}</div>`;

function schedule(m) {
  if (!m.schedule.length) return '';
  return `<ol class="sched">${m.schedule.map((s) => `<li><span class="t" dir="auto">${esc(s.time)}</span><span class="i" dir="auto">${esc(s.item)}</span></li>`).join('')}</ol>`;
}

function front(m, theme, box) {
  return `${cardOpen('invitation', 'inv front', theme, box)}
${art(theme, 'front', m)}
<div class="fit"><div class="in">
${mono(theme, m)}
${p('hosts', m.hosts)}
${p('lead', m.lead)}
${namesHtml(m)}
<p class="ageline" dir="auto">${esc(m.ageLine)}</p>
<div class="when">${datebig(m)}${p('date', m.dateLong)}${p('time', m.timeText)}</div>
<div class="where">${p('venue', m.venue.name)}${addr(m.venue.address)}</div>
${p('dress', m.dress)}
${p('reply', m.replyLine)}
</div></div>
</article>`;
}

export function hasBack(m) {
  return Boolean(m.schedule.length || m.notes || m.venue.mapUrl || (m.photo && m.photo.src));
}

function back(m, theme, box) {
  const photo = m.photo && m.photo.src ? `<figure class="photo"><img src="${esc(m.photo.src)}" alt="${esc(m.photo.alt)}"></figure>` : '';
  return `${cardOpen('invitation', 'inv back', theme, box, photo ? ' has-photo' : '')}
${art(theme, 'back', m)}
${photo}
<div class="fit"><div class="in">
${mono(theme, m, 'mono small')}
${m.schedule.length ? `<h2 class="sect" dir="auto">${esc(m.L.theDay)}</h2>${schedule(m)}` : ''}
<div class="where">${p('label', m.L.where)}${p('venue', m.venue.name)}${addr(m.venue.address)}${m.venue.mapUrl ? `<p class="map" dir="ltr">${esc(m.venue.mapShort)}</p>` : ''}</div>
${m.notes ? `<div class="notes">${notesToHtml(m.notes)}</div>` : ''}
</div></div>
</article>`;
}

function saveTheDate(m, theme) {
  const photo = m.photo && m.photo.src ? `<figure class="photo"><img src="${esc(m.photo.src)}" alt="${esc(m.photo.alt)}"></figure>` : '';
  return `${cardOpen('save-the-date', 'std', theme, POSTCARD, photo ? ' has-photo' : '')}
${art(theme, 'std', m)}
${photo}
<div class="fit"><div class="in">
${mono(theme, m)}
${p('kicker', m.L.saveTheDate)}
${namesHtml(m)}
<p class="ageline" dir="auto">${esc(m.ageLine)}</p>
<div class="when">${datebig(m)}${p('date', m.dateLong)}</div>
${p('place', m.venue.city || m.venue.name)}
${p('follow', m.stdNote)}
</div></div>
</article>`;
}

function details(m, theme, box) {
  const block = (label, body) => (body ? `<section class="blk"><h3 class="label" dir="auto">${esc(label)}</h3>${body}</section>` : '');
  const when = `${p('date', m.dateLong)}${p('time', `${m.time} · ${m.city} (${m.offset})`)}`;
  const where = `${p('venue', m.venue.name)}${addr(m.venue.address)}${m.venue.mapUrl ? `<p class="map" dir="ltr">${esc(m.venue.mapShort)}</p>` : ''}`;
  const reply = `${p('replyby', m.replyBy)}${m.replyTo ? `<p class="replyto" dir="ltr">${esc(m.replyTo)}</p>` : ''}${p('rnote', m.rsvpNote)}`;
  return `${cardOpen('details', 'det', theme, box)}
${art(theme, 'details', m)}
<div class="fit"><div class="in">
${mono(theme, m, 'mono small')}
<h2 class="sect" dir="auto">${esc(m.L.details)}</h2>
${block(m.L.when, when)}
${block(m.L.where, where)}
${m.schedule.length ? block(m.L.theDay, schedule(m)) : ''}
${block(m.L.dress, p('dress', m.dress))}
${m.notes ? block(m.L.notes, `<div class="notes">${notesToHtml(m.notes)}</div>`) : ''}
${block(m.L.reply, reply)}
</div></div>
</article>`;
}

function envelope(m, theme, box, guest) {
  const g = guestLines(guest);
  return `${cardOpen('envelope', 'env', theme, box)}
${art(theme, 'envelope', m)}
<div class="from">${mono(theme, m, 'mono tiny')}${addr(m.returnLines, 'ret')}</div>
<div class="fit"><div class="in to">
<p class="guest" dir="auto">${esc(g.name)}</p>
${addr(g.lines, 'gaddr')}
</div></div>
</article>`;
}

function page({ m, title, themes, box, body, webfonts, arabic }) {
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${webfonts ? fontLink(themes, arabic) : ''}
<style>
@page{size:${box.w}mm ${box.h}mm;margin:0}
:root{--page-w:${box.w}mm;--page-h:${box.h}mm}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

const needsArabic = (doc, extra = '') => hasArabic(JSON.stringify(doc) + extra);

function setup(doc, opts) {
  const theme = pickTheme(opts.theme || doc.theme || DEFAULT_THEME);
  const size = pick(SIZES, opts.size || doc.size || DEFAULT_SIZE, 'size');
  const m = model(doc, { baseDir: opts.baseDir });
  return { theme, size, m, webfonts: opts.webfonts !== false, arabic: needsArabic(doc) };
}

/** The invitation: front, plus a back page when there is something to put on it. */
export function renderInvitation(doc, opts = {}) {
  const { theme, size, m, webfonts, arabic } = setup(doc, opts);
  const box = size.invitation;
  const withBack = opts.back === undefined ? hasBack(m) : Boolean(opts.back);
  const body = front(m, theme, box) + (withBack ? `\n${back(m, theme, box)}` : '');
  return page({ m, title: m.title, themes: [theme], box, body, webfonts, arabic });
}

/** The 4×6 in save-the-date postcard. */
export function renderSaveTheDate(doc, opts = {}) {
  const { theme, m, webfonts, arabic } = setup(doc, opts);
  return page({ m, title: `${m.L.saveTheDate} · ${m.title}`, themes: [theme], box: POSTCARD, body: saveTheDate(m, theme), webfonts, arabic });
}

/** The details card: when, where, the day, dress code, notes and how to reply. */
export function renderDetails(doc, opts = {}) {
  const { theme, size, m, webfonts, arabic } = setup(doc, opts);
  return page({ m, title: `${m.L.details} · ${m.title}`, themes: [theme], box: size.details, body: details(m, theme, size.details), webfonts, arabic });
}

/** One envelope per guest. Guests are objects from the CSV: name plus address columns. */
export function renderEnvelopes(doc, guests, opts = {}) {
  const { theme, m, webfonts } = setup(doc, opts);
  const box = pick(ENVELOPES, opts.envelope || doc.envelope || DEFAULT_ENVELOPE, 'envelope');
  if (!Array.isArray(guests) || !guests.length) throw new Error('envelopes need a guest list: pass --guests guests.csv with a "name" column');
  const arabic = needsArabic(doc, JSON.stringify(guests));
  const body = guests.map((g) => envelope(m, theme, box, g)).join('\n');
  return page({ m, title: `${m.title} · envelopes`, themes: [theme], box, body, webfonts, arabic });
}

/** The invitation front in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, size, webfonts = true, baseDir } = {}) {
  const list = themes.map(pickTheme);
  const s = pick(SIZES, size || doc.size || DEFAULT_SIZE, 'size');
  const m = model(doc, { baseDir });
  const body = list
    .map((t) => `<figure class="preview">${front(m, t, s.invitation)}<figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ m, title: `${m.title} · themes`, themes: list, box: s.invitation, body, webfonts, arabic: needsArabic(doc) });
}
