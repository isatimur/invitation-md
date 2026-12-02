// Party: a kids' party card. Chunky Lilita One sticker names, rounded Nunito,
// a starburst badge with the age, confetti on sky-blue paper and a white ticket panel.

import { star, confetti, text, monoText } from './svg.mjs';

const INK = '#211c55';
const MUTED = '#4b4785';
const SKY = '#cdeeff';
const TOMATO = '#ff5a4f';
const SUN = '#ffc93c';
const MINT = '#22c2a0';
const GRAPE = '#7b5cff';
const DISPLAY = '"Lilita One","Baloo Bhaijaan 2","Arial Rounded MT Bold","Trebuchet MS",sans-serif';
const ROUND = '"Nunito","Baloo Bhaijaan 2","Arial Rounded MT Bold","Trebuchet MS",sans-serif';

function monogram(m) {
  const value = m.age || monoText(m, '');
  const size = value.length <= 1 ? 52 : value.length === 2 ? 44 : 30;
  const fam = `font-family='${DISPLAY.replace(/"/g, '')}' font-size="${size}"`;
  return `<svg viewBox="0 0 100 100" role="presentation">
${star(53, 53, 47, 38, 14, `fill="${INK}"`)}
${star(50, 50, 47, 38, 14, `fill="${SUN}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`)}
<circle cx="50" cy="50" r="31" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 3"/>
${text(52.5, 54.5, value, `${fam} fill="${INK}"`)}
${text(50, 52, value, `${fam} fill="${TOMATO}" stroke="#fff" stroke-width="3" paint-order="stroke" stroke-linejoin="round"`)}
</svg>`;
}

function frame(kind) {
  const [w, h, n] = kind === 'std' ? [152.4, 101.6, 70] : kind === 'details' ? [101.6, 152.4, 60] : kind === 'envelope' ? [184, 133, 64] : kind === 'rsvp' ? [120, 200, 70] : [127, 177.8, 78];
  const flags = kind === 'envelope' || kind === 'rsvp' ? '' : `<svg class="bunting" viewBox="0 0 ${w} 24" preserveAspectRatio="none">${bunting(w)}</svg>`;
  return `<svg class="full" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${confetti({ w, h, n, seed: 7 + w, colours: [TOMATO, SUN, MINT, GRAPE, '#ffffff'], size: 4.2 })}</svg>${flags}`;
}

/** A string of triangle flags sagging across the top of the card. */
function bunting(w) {
  const colours = [TOMATO, SUN, MINT, GRAPE];
  const sag = (x) => 3 + 9 * Math.sin((Math.PI * x) / w);
  const out = [`<path d="M0 3Q${w / 2} 21 ${w} 3" fill="none" stroke="${INK}" stroke-width=".6"/>`];
  const n = Math.round(w / 11);
  for (let i = 1; i < n; i++) {
    const x = (w * i) / n;
    const y = sag(x) - 0.4;
    out.push(`<path d="M${(x - 4).toFixed(2)} ${y.toFixed(2)}L${(x + 4).toFixed(2)} ${y.toFixed(2)}L${x.toFixed(2)} ${(y + 9).toFixed(2)}Z" fill="${colours[i % 4]}" stroke="${INK}" stroke-width=".5" stroke-linejoin="round"/>`);
  }
  return out.join('');
}

const t = '.theme-party';
const PANEL = `background:#fff;border:.6mm solid ${INK};border-radius:calc(5*var(--u));box-shadow:calc(1.6*var(--u)) calc(1.6*var(--u)) 0 ${INK}`;
const PILL = `display:inline-block;border-radius:999px;padding:.25em .9em .3em;font-weight:900`;

export default {
  id: 'party',
  label: 'Party confetti',
  mood: 'Chunky sticker names, rounded type, a starburst age badge and confetti on sky blue. Kids’ birthdays and playful parties.',
  fonts: ['Lilita+One', 'Nunito:wght@600;700;800;900'],
  arabicFonts: ['Baloo+Bhaijaan+2:wght@500;700;800'],
  art: { monogram, frame },
  tokens: {
    bg: SKY, paper: '#ffffff', ink: INK, muted: MUTED, accent: TOMATO, line: 'rgba(33,28,85,.25)',
    'f-display': DISPLAY, 'f-text': ROUND, 'f-label': ROUND, track: '.06em', case: 'uppercase', input: '#fff', names: TOMATO, button: INK, radius: '14px', 'w-display': '400',
  },
  rsvpCss: `
${t}{font-weight:700}
${t} .sheet>.art{position:fixed;inset:0;z-index:0}
${t} .sheet>.art svg{width:100%;height:100%}
${t} .sheet{background:transparent;box-shadow:none;overflow:visible}
${t} .hero,${t} main{position:relative;z-index:1;background:#fff;border:3px solid ${INK};border-radius:22px;box-shadow:7px 7px 0 ${INK};margin-bottom:22px}
${t} .hero .mono{width:120px;height:120px;transform:rotate(-8deg)}
${t} .lead{font-weight:900}
${t} .names{text-shadow:.05em .05em 0 ${INK}}
${t} .names .amp{color:${GRAPE}}
${t} .ageline{display:inline-block;background:${GRAPE};color:#fff;border-radius:999px;padding:4px 16px;font-weight:900}
${t} .when .date{font-family:${DISPLAY};font-size:1.3em}
${t} .blk{border-color:transparent}
${t} .blk h2{color:${GRAPE}}
${t} .form{border-top:3px dashed ${INK}}
${t} .foot{position:relative;z-index:1}
`,
  css: `
${t}{background:${SKY};color:${INK};font-family:${ROUND};font-weight:700;text-align:center;padding:calc(26*var(--u)) calc(11*var(--u)) calc(12*var(--u))}
${t} .art svg.full{position:absolute;inset:0;width:100%;height:100%}
${t} .art svg.bunting{position:absolute;top:0;left:0;width:100%;height:calc(24*var(--u))}
${t} .fit{${PANEL};padding:calc(5*var(--u)) calc(6*var(--u))}
${t} .names.n-short{font-size:6.2em}
${t} .mono{width:7.6em;height:7.6em;margin:0 auto .5em;transform:rotate(-8deg)}
${t} .mono.small{width:5em;height:5em}
${t} .hosts,${t} .lead{font-weight:900;font-size:.86em;text-transform:uppercase;letter-spacing:.06em;line-height:1.35;color:${MUTED}}
${t} .lead{max-width:20em;margin:.2em auto 0}
${t} .names{font-family:${DISPLAY};font-weight:400;font-size:4.3em;line-height:1;margin:.12em 0 .14em;color:${TOMATO};text-shadow:.055em .055em 0 ${INK};letter-spacing:.01em}
${t} .names .name{display:block}
${t} .names .amp{display:block;font-size:.5em;color:${GRAPE}}
${t} .names .comma{display:none}
${t} .ageline{${PILL};background:${GRAPE};color:#fff;font-size:1em;text-transform:uppercase;letter-spacing:.04em;margin-bottom:.3em}
${t} .when{margin-top:.5em}
${t} .date{font-family:${DISPLAY};font-size:1.45em;line-height:1.15}
${t} .time{font-weight:900;color:${TOMATO};font-size:1.1em}
${t} .where{margin-top:.6em}
${t} .venue{font-weight:900;font-size:1.08em}
${t} .addr{font-weight:700;font-size:.95em;color:${MUTED};line-height:1.35}
${t} .dress{${PILL};background:${MINT};color:#fff;margin-top:.6em;font-size:.9em}
${t} .reply{margin-top:.8em;font-weight:800;font-size:.86em;color:${MUTED}}
${t} .sect{font-family:${DISPLAY};font-weight:400;font-size:2.8em;line-height:1;color:${TOMATO};text-shadow:.05em .05em 0 ${INK};margin-bottom:.35em}
${t} .sched{display:inline-block;text-align:start;margin-bottom:.8em}
${t} .sched li{display:flex;gap:.7em;align-items:center;padding:.18em 0}
${t} .sched .t{${PILL};flex:none;background:${SUN};color:${INK};font-size:.85em;min-width:5em;text-align:center}
${t} .sched .i{font-weight:800}
${t} .label{${PILL};background:${INK};color:#fff;font-size:.74em;text-transform:uppercase;letter-spacing:.08em;margin-bottom:.3em}
${t} .map{font-weight:800;color:${GRAPE};font-size:.9em}
${t} .notes{margin-top:.8em;font-size:.95em;line-height:1.4}
${t} .notes p+p{margin-top:.4em}
${t}.std{padding:calc(20*var(--u)) calc(12*var(--u)) calc(10*var(--u))}
${t}.std .names.n-short{font-size:5em}
${t}.std .fit>.in{display:grid;grid-template-columns:auto 1fr;column-gap:calc(5*var(--u));align-items:center;text-align:start}
${t}.std .in>*{grid-column:2}
${t}.std .mono{grid-column:1;grid-row:1 / span 7;width:8.6em;height:8.6em;margin:0}
${t}.std .kicker{${PILL};justify-self:start;background:${TOMATO};color:#fff;text-transform:uppercase;letter-spacing:.06em;font-size:.86em}
${t}.std .names{font-size:3.6em;margin:.12em 0}
${t}.std .names .name,${t}.std .names .amp{display:inline-block}
${t}.std .ageline{justify-self:start}
${t}.std .when{margin:0}
${t}.std .place{font-weight:900;color:${MUTED}}
${t}.std .follow{font-weight:800;font-size:.82em;color:${GRAPE};margin-top:.4em}
${t}.det{padding:calc(20*var(--u)) calc(8*var(--u)) calc(9*var(--u))}
${t}.det .fit{padding:calc(5*var(--u)) calc(5*var(--u))}
${t}.det .mono{display:none}
${t}.det .sect{font-size:2.4em;margin-bottom:.1em}
${t}.det .blk{margin-top:.55em}
${t}.det .date{font-size:1.15em}
${t}.det .time,${t}.det .addr,${t}.det .replyby,${t}.det .replyto,${t}.det .rnote{font-size:.88em}
${t}.det .dress{margin:0}
${t}.det .sched{margin:0}
${t}.det .notes{margin:0;font-size:.88em}
${t}.env{padding:calc(28*var(--u)) calc(12*var(--u)) calc(12*var(--u));padding-inline-start:30%}
${t}.env .from{position:absolute;z-index:1;top:calc(9*var(--u));inset-inline-start:calc(9*var(--u));display:flex;gap:.6em;align-items:center;text-align:start;background:#fff;border:.5mm solid ${INK};border-radius:calc(3*var(--u));padding:.5em .9em .5em .5em}
${t}.env .mono.tiny{width:3.4em;height:3.4em;flex:none;margin:0}
${t}.env .ret{font-size:.78em;font-weight:800;line-height:1.35;color:${MUTED}}
${t}.env .fit{text-align:start;padding:calc(5*var(--u)) calc(7*var(--u))}
${t}.env .guest{font-family:${DISPLAY};font-size:2.1em;line-height:1.05;color:${TOMATO};text-shadow:.05em .05em 0 ${INK};margin-bottom:.2em}
${t}.env .gaddr{font-weight:800;font-size:1.05em;line-height:1.4}
`,
};
