// Deco: an art-deco evening card. Limelight names in gold foil, Marcellus
// capitals, stepped gold frames and sunray fans on deep emerald-black.

import { rays, text, monoText, letterSize, noise } from './svg.mjs';

const NIGHT = '#0f1d1b';
const GOLD = '#d6b56d';
const PALE = '#f3e2ad';
const CHAMPAGNE = '#eadcb4';
const MUTED = '#b4a57c';
const DISPLAY = '"Limelight","Reem Kufi","Didot","Bodoni 72",serif';
const ROMAN = '"Marcellus","Reem Kufi","Trajan Pro","Optima",Georgia,serif';
const ROMAN_SC = '"Marcellus SC","Reem Kufi","Marcellus","Optima",Georgia,serif';
const FOIL = 'linear-gradient(100deg,#9c7a35 0%,#f6e3a1 22%,#c9a04f 42%,#fff3c8 55%,#b58a3c 76%,#f0d58c 100%)';

function monogram(m) {
  const size = letterSize(m, 40, 30, 22);
  return `<svg viewBox="0 0 100 100" role="presentation">
${rays(50, 50, 30, 49, 15, -64, 64, `stroke="${GOLD}" stroke-width=".55"`)}
<polygon points="50,3 97,50 50,97 3,50" fill="${NIGHT}" stroke="${GOLD}" stroke-width="1.3"/>
<polygon points="50,9.5 90.5,50 50,90.5 9.5,50" fill="none" stroke="${GOLD}" stroke-width=".5"/>
<polygon points="50,15 52.2,17.2 50,19.4 47.8,17.2" fill="${PALE}"/><polygon points="50,80.6 52.2,82.8 50,85 47.8,82.8" fill="${PALE}"/>
${text(50, 51, monoText(m, ''), `font-family='${DISPLAY.replace(/"/g, '')}' font-size="${size}" fill="${PALE}"`)}
</svg>`;
}

/** A stepped (ziggurat) frame path inset by i with steps of s. */
function stepped(w, h, i, s) {
  const p = [
    [i + 2 * s, i], [w - i - 2 * s, i], [w - i - 2 * s, i + s], [w - i - s, i + s], [w - i - s, i + 2 * s], [w - i, i + 2 * s],
    [w - i, h - i - 2 * s], [w - i - s, h - i - 2 * s], [w - i - s, h - i - s], [w - i - 2 * s, h - i - s], [w - i - 2 * s, h - i],
    [i + 2 * s, h - i], [i + 2 * s, h - i - s], [i + s, h - i - s], [i + s, h - i - 2 * s], [i, h - i - 2 * s],
    [i, i + 2 * s], [i + s, i + 2 * s], [i + s, i + s], [i + 2 * s, i + s],
  ];
  return `M${p.map((q) => q.map((n) => Number(n.toFixed(2))).join(' ')).join('L')}Z`;
}

function frame(kind) {
  if (kind === 'rsvp') return '';
  if (kind === 'envelope') {
    return `<svg class="corner tl" viewBox="0 0 30 30"><path d="M2 28V2H28M6 28V6H28M10 28V10H28" fill="none" stroke="${GOLD}" stroke-width=".7"/></svg><svg class="corner br" viewBox="0 0 30 30"><path d="M2 28V2H28M6 28V6H28M10 28V10H28" fill="none" stroke="${GOLD}" stroke-width=".7"/></svg>`;
  }
  const [w, h] = kind === 'std' ? [152.4, 101.6] : kind === 'details' ? [101.6, 152.4] : [127, 177.8];
  const fan = kind === 'std' ? 9 : 14;
  return `<svg class="full" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
<rect x="4.5" y="4.5" width="${w - 9}" height="${h - 9}" fill="none" stroke="${GOLD}" stroke-width=".6"/>
<path d="${stepped(w, h, 7.5, 2.6)}" fill="none" stroke="${GOLD}" stroke-width=".35"/>
<path d="${stepped(w, h, 9, 2.6)}" fill="none" stroke="${GOLD}" stroke-width=".18"/>
${rays(w / 2, 9, 2.5, fan, 13, 108, 252, `stroke="${GOLD}" stroke-width=".3"`)}
${rays(w / 2, h - 9, 2.5, fan, 13, -72, 72, `stroke="${GOLD}" stroke-width=".3"`)}
<circle cx="${w / 2}" cy="9" r="1.4" fill="${PALE}"/><circle cx="${w / 2}" cy="${h - 9}" r="1.4" fill="${PALE}"/>
</svg>`;
}

const t = '.theme-deco';
const FOILTEXT = `background:${FOIL};-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent`;
const SC = `font-family:${ROMAN_SC};letter-spacing:.24em;font-size:.8em`;

export default {
  id: 'deco',
  label: 'Art deco evening',
  mood: 'Gold-foil Limelight names, Marcellus capitals, stepped frames and sunray fans on deep emerald. Evening weddings, dinners, galas.',
  fonts: ['Limelight', 'Marcellus', 'Marcellus+SC'],
  arabicFonts: ['Reem+Kufi:wght@400;500;600;700', 'Amiri:wght@400;700'],
  art: { monogram, frame },
  tokens: {
    bg: '#081110', paper: NIGHT, ink: CHAMPAGNE, muted: MUTED, accent: GOLD, line: 'rgba(214,181,109,.35)',
    'f-display': DISPLAY, 'f-text': ROMAN, 'f-label': ROMAN_SC, track: '.24em', case: 'none', input: '#162825', names: PALE, 'button-ink': NIGHT,
  },
  rsvpCss: `
${t} .sheet{background-image:${noise(0.08)};outline:1px solid ${GOLD};outline-offset:-10px;box-shadow:0 0 0 1px rgba(214,181,109,.4),0 30px 80px rgba(0,0,0,.6)}
${t} .hero .mono{width:104px;height:104px}
${t} .names{${FOILTEXT};font-size:clamp(40px,10vw,68px);line-height:1.15}
${t} .names .amp{font-family:${ROMAN_SC};font-size:.4em;vertical-align:middle;padding:0 .3em}
${t} .when .date{font-family:${ROMAN_SC};letter-spacing:.14em}
${t} .links a{border-color:${GOLD};color:${PALE}}
${t} button{background:${FOIL}}
${t} input[type=text],${t} select,${t} textarea,${t} .choice label{border-color:rgba(214,181,109,.5)}
`,
  css: `
${t}{background-color:${NIGHT};background-image:radial-gradient(70% 50% at 50% 38%,rgba(214,181,109,.10),rgba(214,181,109,0) 70%),${noise(0.09)};
  color:${CHAMPAGNE};font-family:${ROMAN};text-align:center;padding:calc(22*var(--u)) calc(16*var(--u)) calc(20*var(--u))}
${t} .art svg.full{position:absolute;inset:0;width:100%;height:100%}
${t} .mono{width:5.6em;height:5.6em;margin:0 auto .9em}
${t} .mono.small{width:4.2em;height:4.2em}
${t} .hosts{${SC};line-height:1.6;color:${CHAMPAGNE}}
${t} .lead{font-size:.95em;line-height:1.45;color:${MUTED};max-width:20em;margin:.35em auto 0}
${t} .names{font-family:${DISPLAY};font-weight:400;font-size:3.1em;line-height:1.12;margin:.35em 0 .3em;${FOILTEXT}}
${t} .names .name{display:block}
${t} .names .amp{display:block;font-family:${ROMAN_SC};font-size:.36em;letter-spacing:.3em;line-height:1.6}
${t} .names .comma{display:none}
${t} .ageline{${SC};color:${GOLD}}
${t} .when{margin-top:.3em}
${t} .date{display:flex;align-items:center;justify-content:center;gap:.8em;${SC};font-size:.86em;color:${PALE}}
${t} .date::before,${t} .date::after{content:"";flex:0 1 2.2em;height:.2mm;background:${GOLD}}
${t} .time{margin-top:.25em;font-size:.95em}
${t} .where{margin-top:.8em}
${t} .venue{${SC};font-size:.92em;color:${PALE}}
${t} .addr{font-size:.88em;color:${MUTED};line-height:1.45}
${t} .dress{display:inline-block;margin-top:.9em;border:.25mm solid ${GOLD};padding:.35em 1em;${SC};font-size:.72em;color:${GOLD}}
${t} .reply{margin-top:1em;font-size:.8em;color:${MUTED};line-height:1.5}
${t} .sect{font-family:${DISPLAY};font-weight:400;font-size:2.3em;line-height:1.1;margin-bottom:.5em;${FOILTEXT}}
${t} .sched{margin:0 auto .9em;max-width:20em}
${t} .sched li{display:flex;align-items:baseline;gap:.6em;padding:.25em 0}
${t} .sched .t{flex:none;${SC};font-size:.76em;color:${GOLD};letter-spacing:.12em}
${t} .sched .i{flex:1;text-align:start;border-bottom:.15mm dotted rgba(214,181,109,.45);padding-bottom:.15em}
${t} .label{${SC};color:${GOLD};font-size:.72em;margin-bottom:.25em}
${t} .map{font-size:.85em;color:${PALE};margin-top:.2em}
${t} .notes{margin-top:.9em;font-size:.9em;line-height:1.5;color:${CHAMPAGNE}}
${t} .notes p+p{margin-top:.5em}
${t}.std{padding:calc(16*var(--u)) calc(20*var(--u))}
${t}.std .mono{display:none}
${t}.std .kicker{${SC};font-size:.86em;letter-spacing:.42em;color:${GOLD}}
${t}.std .names{font-size:2.7em;margin:.25em 0 .2em}
${t}.std .names .name,${t}.std .names .amp{display:inline-block}
${t}.std .names .amp{padding:0 .4em;vertical-align:.25em}
${t}.std .datebig{display:flex;justify-content:center;align-items:center;gap:.35em;font-family:${DISPLAY};font-size:2.2em;line-height:1;${FOILTEXT}}
${t}.std .datebig span+span::before{content:"◆";font-size:.32em;vertical-align:.5em;padding-inline-end:.6em;color:${GOLD};-webkit-text-fill-color:${GOLD}}
${t}.std .date{display:none}
${t}.std .place{${SC};font-size:.78em;margin-top:.7em;color:${PALE}}
${t}.std .follow{font-size:.78em;color:${MUTED};margin-top:.4em}
${t}.det{padding:calc(20*var(--u)) calc(14*var(--u)) calc(19*var(--u))}
${t}.det .mono{display:none}
${t}.det .sect{font-size:2em;margin-bottom:.2em}
${t}.det .blk{margin-top:.6em}
${t}.det .date{font-size:.72em}
${t}.det .time,${t}.det .addr,${t}.det .replyby,${t}.det .replyto,${t}.det .rnote{font-size:.86em}
${t}.det .dress{margin:0}
${t}.det .sched{margin:0 auto}
${t}.det .sched li{padding:.1em 0}
${t}.det .notes{margin:0;font-size:.84em}
${t}.env{padding:calc(32*var(--u)) calc(16*var(--u)) calc(14*var(--u));padding-inline-start:40%}
${t}.env .art .corner{position:absolute;width:calc(20*var(--u));height:calc(20*var(--u))}
${t}.env .art .tl{top:calc(5*var(--u));left:calc(5*var(--u))}
${t}.env .art .br{bottom:calc(5*var(--u));right:calc(5*var(--u));transform:rotate(180deg)}
${t}.env .from{position:absolute;top:calc(11*var(--u));inset-inline-start:calc(13*var(--u));display:flex;gap:.7em;align-items:center;text-align:start}
${t}.env .mono.tiny{width:3.4em;height:3.4em;flex:none;margin:0}
${t}.env .ret{${SC};font-size:.66em;letter-spacing:.14em;line-height:1.6;color:${MUTED}}
${t}.env .fit{text-align:start}
${t}.env .guest{font-family:${DISPLAY};font-size:2.1em;line-height:1.15;margin-bottom:.3em;${FOILTEXT}}
${t}.env .gaddr{${SC};font-size:.95em;letter-spacing:.1em;line-height:1.6;color:${PALE}}
`,
};
