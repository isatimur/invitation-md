// The RSVP page: one static HTML file the hosts can put on any web host.
// It never collects or stores answers. In "email" mode the form opens the
// guest's email app with the reply written out (mailto:). In "link" mode the
// form posts to the https address the hosts give (their own form service).

import { esc, notesToHtml } from './text.mjs';
import { fill } from './i18n.mjs';
import { icsFor } from './dates.mjs';
import { model } from './model.mjs';
import { fontLink, pickTheme } from './render.mjs';
import { DEFAULT_THEME } from '../themes/index.mjs';
import { hasArabic } from './text.mjs';

const RSVP_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font-family:var(--f-text);font-size:18px;line-height:1.55;min-height:100vh;padding:clamp(12px,4vw,48px) clamp(10px,3vw,24px)}
.skip{position:absolute;inset-inline-start:8px;top:8px;background:var(--ink);color:var(--paper);padding:8px 14px;z-index:9;transform:translateY(-300%)}
.skip:focus{transform:none}
a{color:inherit;text-underline-offset:.2em}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.sheet{max-width:620px;margin:0 auto;background:var(--paper);position:relative;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.08),0 24px 60px rgba(0,0,0,.18)}
.sheet>.art{position:absolute;inset:0;pointer-events:none;z-index:0}
.hero,main{position:relative;z-index:1}
.hero{text-align:center;padding:clamp(36px,8vw,64px) clamp(20px,6vw,56px) 28px;position:relative}
.hero .mono{width:88px;height:88px;margin:0 auto 22px}
.hero .mono svg{width:100%;height:100%;display:block;overflow:visible}
.lead{font-family:var(--f-label);font-size:.82em;letter-spacing:var(--track,.14em);text-transform:var(--case,uppercase);color:var(--muted);max-width:30em;margin:0 auto}
.names{font-family:var(--f-display);font-weight:var(--w-display,400);font-size:clamp(44px,11vw,76px);line-height:1.08;margin:.25em 0 .2em;color:var(--names,var(--ink))}
.names span{display:inline-block}
.names .amp{font-size:.7em;padding:0 .15em;color:var(--accent)}
.ageline{font-family:var(--f-label);color:var(--accent);margin-bottom:.4em}
.when{font-size:1.1em}
.when .time{color:var(--muted)}
.venue{margin-top:1em;font-weight:600}
.addr{color:var(--muted)}
.links{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:22px}
.links a{display:inline-block;border:1px solid var(--line);padding:9px 16px;text-decoration:none;font-family:var(--f-label);font-size:.8em;letter-spacing:.08em;text-transform:var(--case,uppercase);border-radius:var(--radius,0)}
.links a:hover{border-color:var(--ink)}
.blk{padding:26px clamp(20px,6vw,56px);border-top:1px solid var(--line)}
.blk h2,.form h2{font-family:var(--f-label);font-size:.8em;letter-spacing:var(--track,.14em);text-transform:var(--case,uppercase);color:var(--accent);font-weight:600;margin-bottom:12px}
.sched li{display:flex;gap:16px;padding:6px 0;border-bottom:1px dotted var(--line)}
.sched li:last-child{border:0}
.sched .t{flex:none;min-width:5.2em;font-variant-numeric:tabular-nums;color:var(--muted)}
.notes p+p,.notes p+ul,.notes ul+p{margin-top:.6em}
.notes li{padding-inline-start:1em;position:relative}
.notes li::before{content:"·";position:absolute;inset-inline-start:0}
.tz{color:var(--muted);font-size:.85em;margin-top:8px}
.form{padding:30px clamp(20px,6vw,56px) 40px;border-top:1px solid var(--line);background:var(--form-bg,transparent)}
.form h2{font-family:var(--f-display);font-size:clamp(30px,7vw,40px);letter-spacing:0;text-transform:none;color:var(--ink);font-weight:var(--w-display,400);line-height:1.15;margin-bottom:4px}
.by{color:var(--muted);margin-bottom:22px}
.field{margin-bottom:18px;border:0}
.field>label,.field legend{display:block;font-family:var(--f-label);font-size:.78em;letter-spacing:.1em;text-transform:var(--case,uppercase);margin-bottom:6px;color:var(--muted)}
input[type=text],select,textarea{width:100%;font:inherit;color:var(--ink);background:var(--input,#fff);border:1px solid var(--line);border-radius:var(--radius,0);padding:11px 12px}
textarea{min-height:96px;resize:vertical}
input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--accent);outline-offset:1px}
.choice{display:flex;flex-wrap:wrap;gap:10px}
.choice label{flex:1 1 200px;display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:var(--radius,0);padding:12px 14px;cursor:pointer;background:var(--input,#fff)}
.choice input{accent-color:var(--accent);width:18px;height:18px}
.choice label:has(input:checked){border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
button{font:inherit;font-family:var(--f-label);letter-spacing:.12em;text-transform:var(--case,uppercase);font-size:.9em;background:var(--button,var(--ink));color:var(--button-ink,var(--paper));border:0;border-radius:var(--radius,0);padding:15px 28px;cursor:pointer;width:100%;margin-top:6px}
button:hover{filter:brightness(1.12)}
.privacy{font-size:.82em;color:var(--muted);margin-top:16px}
.sent{margin-top:14px;padding:12px 14px;border:1px solid var(--accent);border-radius:var(--radius,0)}
.foot{text-align:center;font-size:.75em;color:var(--muted);padding:18px 0 4px}
html[dir=rtl] .lead,html[dir=rtl] .blk h2,html[dir=rtl] button,html[dir=rtl] .links a,html[dir=rtl] .field>label,html[dir=rtl] .field legend{letter-spacing:0}
@media (max-width:420px){body{font-size:17px}.sched li{gap:10px}}
`;

const RSVP_SCRIPT = `(function(){var c=JSON.parse(document.getElementById('rsvp-data').textContent);var f=document.getElementById('reply');var box=document.getElementById('if-yes');
function sync(){var y=f.querySelector('input[name=attending]:checked');if(box)box.hidden=!!(y&&y.value==='no');}
f.addEventListener('change',sync);sync();
if(c.mode!=='email')return;
f.addEventListener('submit',function(e){e.preventDefault();if(!f.reportValidity())return;var d=new FormData(f);var yes=d.get('attending')==='yes';
var t=[c.l.name+': '+d.get('name'),c.l.attending+': '+(yes?c.l.yes:c.l.no)];
if(yes){t.push(c.l.guests+': '+(d.get('party')||'1'));if(d.get('diet'))t.push(c.l.diet+': '+d.get('diet'));}
if(d.get('message'))t.push('',d.get('message'));
location.href='mailto:'+c.to+'?subject='+encodeURIComponent(c.subject+' · '+d.get('name'))+'&body='+encodeURIComponent(t.join('\\n'));
document.getElementById('sent').hidden=false;});})();`;

/** JSON that is safe inside a <script> element. */
export function scriptJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

const slug = (s) => String(s).normalize('NFKD').replace(/[^\w\s-]/g, '').trim().toLowerCase().replace(/[\s_-]+/g, '-').replace(/^-|-$/g, '') || 'invitation';

function tokensCss(theme) {
  const t = theme.tokens;
  return `.theme-${theme.id}{${Object.entries(t).map(([k, v]) => `--${k}:${v}`).join(';')}}`;
}

/** Render the RSVP page for an event. */
export function renderRsvp(doc, opts = {}) {
  const theme = pickTheme(opts.theme || doc.theme || DEFAULT_THEME);
  const m = model(doc, { baseDir: opts.baseDir });
  const L = m.L;
  const r = doc.rsvp || {};
  const mode = r.method === 'link' ? 'link' : 'email';
  const max = r.max_party || 2;
  const subject = `${L.rsvp}: ${m.title}`;
  const action = mode === 'email' ? `mailto:${r.email}?subject=${encodeURIComponent(subject)}` : r.url;
  const location = [m.venue.name, ...m.venue.address].join(', ');
  const ics = icsFor({
    title: m.title, date: doc.date, time: doc.time, end_time: doc.end_time, timezone: doc.timezone,
    location, description: m.lead, url: m.venue.mapUrl, uid: `${slug(m.title)}-${doc.date}@invitation-md`,
  });
  const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  const data = {
    mode,
    to: mode === 'email' ? r.email : '',
    subject,
    l: { name: L.name, attending: L.attending, yes: L.yesShort, no: L.noShort, guests: L.guests, diet: L.diet },
  };
  const p = (cls, text) => (text ? `<p class="${cls}" dir="auto">${esc(text)}</p>` : '');
  const names = m.names.map((n) => `<span class="name">${esc(n)}</span>`).join(` <span class="amp">${esc(m.and)}</span> `);
  const party = max > 1
    ? `<div class="field"><label for="party">${esc(L.party)}</label><select id="party" name="party">${Array.from({ length: max }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></div>`
    : '<input type="hidden" name="party" value="1">';
  const sched = m.schedule.length
    ? `<section class="blk"><h2 dir="auto">${esc(L.theDay)}</h2><ol class="sched">${m.schedule.map((s) => `<li><span class="t" dir="auto">${esc(s.time)}</span><span class="i" dir="auto">${esc(s.item)}</span></li>`).join('')}</ol><p class="tz" dir="auto">${esc(fill(L.timeNote, { city: m.city, offset: m.offset }))}</p></section>`
    : '';
  const extra = [
    m.dress ? `<section class="blk"><h2 dir="auto">${esc(L.dress)}</h2>${p('dress', m.dress)}</section>` : '',
    m.notes ? `<section class="blk"><h2 dir="auto">${esc(L.notes)}</h2><div class="notes">${notesToHtml(m.notes)}</div></section>` : '',
  ].join('');
  const privacy = mode === 'email' ? fill(L.privacyEmail, { to: r.email }) : L.privacyLink;
  const arabic = hasArabic(JSON.stringify(doc));
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(`${L.rsvp} · ${m.title}`)}</title>
${opts.webfonts === false ? '' : fontLink([theme], arabic)}
<style>
${RSVP_CSS}
${tokensCss(theme)}
${theme.rsvpCss || ''}
</style>
</head>
<body class="rsvp theme-${theme.id}">
<a class="skip" href="#reply">${esc(L.skip)}</a>
<div class="sheet">
<div class="art" aria-hidden="true">${theme.art.frame('rsvp', m)}</div>
<header class="hero">
<div class="mono" aria-hidden="true">${theme.art.monogram(m)}</div>
${p('lead', m.hosts ? `${m.hosts} ${m.lead}` : m.lead)}
<h1 class="names" dir="auto">${names}</h1>
${p('ageline', m.ageLine)}
<div class="when">${p('date', m.dateLong)}${p('time', m.timeText)}</div>
${p('venue', m.venue.name)}
${m.venue.address.length ? `<p class="addr" dir="auto">${m.venue.address.map(esc).join('<br>')}</p>` : ''}
<p class="links">${m.venue.mapUrl ? `<a href="${esc(m.venue.mapUrl)}" rel="noopener">${esc(L.openMap)}</a>` : ''}<a href="${esc(icsHref)}" download="${esc(slug(m.title))}.ics">${esc(L.calendar)}</a></p>
</header>
<main>
${sched}${extra}
<form id="reply" class="form" action="${esc(action)}" method="post"${mode === 'email' ? ' enctype="text/plain"' : ''}>
<h2 dir="auto">${esc(L.rsvpTitle)}</h2>
${p('by', m.replyBy)}
${p('by', m.rsvpNote)}
<div class="field"><label for="name">${esc(L.name)}</label><input type="text" id="name" name="name" required autocomplete="name"></div>
<fieldset class="field"><legend>${esc(L.attending)}</legend><div class="choice">
<label><input type="radio" name="attending" value="yes" required> <span>${esc(L.yes)}</span></label>
<label><input type="radio" name="attending" value="no"> <span>${esc(L.no)}</span></label>
</div></fieldset>
<div id="if-yes">
${party}
<div class="field"><label for="diet">${esc(L.diet)}</label><input type="text" id="diet" name="diet"></div>
</div>
<div class="field"><label for="message">${esc(L.message)}</label><textarea id="message" name="message"></textarea></div>
<button type="submit">${esc(L.send)}</button>
<p class="privacy" dir="auto">${esc(privacy)}</p>
<p class="sent" id="sent" role="status" hidden dir="auto">${esc(fill(L.sent, { to: r.email || '' }))}</p>
</form>
</main>
</div>
<p class="foot">invitation-md</p>
<script type="application/json" id="rsvp-data">${scriptJson(data)}</script>
<script>${RSVP_SCRIPT}</script>
</body>
</html>
`;
}
