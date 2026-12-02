// Engraved: the classic wedding card. Copperplate script names, Garamond small
// caps, navy ink pressed into white cotton, a blind-debossed panel and a crest monogram.

import { laurel, star, text, monoText, letterSize, noise } from './svg.mjs';

const INK = '#1f2b46';
const MUTED = '#5a6479';
const PAPER = '#fbfbf9';
const SCRIPT = '"Pinyon Script","Aref Ruqaa","Snell Roundhand",cursive';
const SERIF = '"Cormorant Garamond","Amiri","Garamond","Iowan Old Style",Georgia,serif';
const SC = '"Cormorant SC","Amiri","Cormorant Garamond",Georgia,serif';

// A fine rule with a lozenge in the middle, as a CSS background.
const RULE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 8'><path d='M0 4H52M68 4H120' stroke='${INK}' stroke-width='.5'/><path d='M60 .6L63.4 4 60 7.4 56.6 4Z' fill='none' stroke='${INK}' stroke-width='.6'/><circle cx='60' cy='4' r='1' fill='${INK}'/></svg>`)}")`;

function monogram(m) {
  const size = letterSize(m, 46, 38, 28);
  return `<svg viewBox="0 0 100 100" role="presentation">
<circle cx="50" cy="50" r="47" fill="none" stroke="${INK}" stroke-width=".7"/>
<circle cx="50" cy="50" r="44.2" fill="none" stroke="${INK}" stroke-width=".3"/>
${laurel({ cx: 50, cy: 50, r: 38, from: 200, to: 290, n: 7, len: 7, wid: 2.6, attrs: `fill="${INK}"`, stem: `stroke="${INK}" stroke-width=".45"` })}
${laurel({ cx: 50, cy: 50, r: 38, from: 160, to: 70, n: 7, len: 7, wid: 2.6, attrs: `fill="${INK}"`, stem: `stroke="${INK}" stroke-width=".45"` })}
${star(50, 9.2, 2.2, 0.9, 4, `fill="${INK}"`)}${star(50, 90.8, 2.2, 0.9, 4, `fill="${INK}"`)}
${text(50, 49, monoText(m), `font-family='${SCRIPT.replace(/"/g, '')}' font-size="${size}" fill="${INK}"`)}
</svg>`;
}

function frame(kind) {
  if (kind === 'envelope' || kind === 'rsvp') return '';
  const [w, h] = kind === 'std' ? [152.4, 101.6] : kind === 'details' ? [101.6, 152.4] : [127, 177.8];
  const i = 8.6;
  const corner = (x, y) => star(x, y, 1.5, 0.55, 4, `fill="${INK}"`);
  return `<svg class="full" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
<rect x="${i}" y="${i}" width="${w - 2 * i}" height="${h - 2 * i}" fill="none" stroke="${INK}" stroke-width=".35"/>
<rect x="${i + 1.3}" y="${i + 1.3}" width="${w - 2 * i - 2.6}" height="${h - 2 * i - 2.6}" fill="none" stroke="${INK}" stroke-width=".15"/>
${corner(i, i)}${corner(w - i, i)}${corner(i, h - i)}${corner(w - i, h - i)}
</svg>`;
}

const t = '.theme-engraved';

export default {
  id: 'engraved',
  label: 'Classic engraved',
  mood: 'Copperplate script and Garamond small caps in navy ink on white cotton. Formal weddings and black-tie dinners.',
  fonts: ['Pinyon+Script', 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500', 'Cormorant+SC:wght@400;500;600'],
  arabicFonts: ['Aref+Ruqaa:wght@400;700', 'Amiri:ital,wght@0,400;0,700;1,400'],
  art: { monogram, frame },
  tokens: {
    bg: '#e6e8ec', paper: PAPER, ink: INK, muted: MUTED, accent: '#7a5c2e', line: 'rgba(31,43,70,.22)',
    'f-display': SCRIPT, 'f-text': SERIF, 'f-label': SC, track: '.16em', case: 'none', input: '#fff', names: INK,
  },
  rsvpCss: `
${t} .sheet{background-image:${noise(0.035)};outline:1px solid rgba(31,43,70,.35);outline-offset:-14px}
${t} .hero{padding-top:clamp(48px,10vw,72px)}
${t} .lead{font-size:1em;letter-spacing:.08em}
${t} .names .amp{font-family:${SERIF};font-style:italic;font-size:.5em;color:${MUTED}}
${t} .when .date{font-family:${SC};letter-spacing:.12em;font-size:1.05em}
${t} .when .time{font-style:italic}
${t} .blk h2{font-size:.95em}
`,
  css: `
${t}{background-color:${PAPER};background-image:${noise(0.045)};color:${INK};font-family:${SERIF};text-align:center;
  padding:calc(15*var(--u)) calc(15*var(--u)) calc(14*var(--u))}
${t} .art::before{content:"";position:absolute;inset:calc(4.6*var(--u));border-radius:.5mm;
  box-shadow:inset .22mm .22mm .35mm rgba(20,28,48,.16),inset -.22mm -.22mm .3mm rgba(255,255,255,1),0 0 0 .2mm rgba(255,255,255,.8)}
${t} .fit{text-shadow:0 .028em 0 rgba(255,255,255,.9),0 -.014em .012em rgba(12,18,36,.24)}
${t} .mono{width:6.4em;height:6.4em;margin:0 auto 1.1em}
${t} .mono.small{width:4.2em;height:4.2em;margin-bottom:.8em}
${t} .hosts{font-family:${SC};font-size:1.08em;letter-spacing:.1em;line-height:1.35}
${t} .lead{font-style:italic;font-size:1.12em;line-height:1.35;max-width:19em;margin:.25em auto 0}
${t} .names{font-family:${SCRIPT};font-weight:400;font-size:3.45em;line-height:1.08;margin:.22em 0 .2em}
${t} .names:lang(ar){line-height:1.75;font-size:3em}
${t} .names .name{display:block}
${t} .names .amp{display:block;font-family:${SERIF};font-style:italic;font-size:.42em;line-height:1.25;color:${MUTED};letter-spacing:.06em}
${t} .names .comma{display:none}
${t} .ageline{font-style:italic;font-size:1.1em;margin-bottom:.3em}
${t} .when::before{content:"";display:block;width:7.5em;height:.55em;margin:.2em auto .8em;background:${RULE} center/contain no-repeat}
${t} .date{font-family:${SC};font-size:1.12em;letter-spacing:.12em;line-height:1.35}
${t} .time{font-style:italic;font-size:1.06em}
${t} .where{margin-top:.85em}
${t} .venue{font-family:${SC};font-size:1.12em;letter-spacing:.1em;line-height:1.3}
${t} .addr{font-size:.98em;line-height:1.35;color:${MUTED}}
${t} .dress{margin-top:.75em;font-style:italic;font-size:1em}
${t} .reply{margin-top:1.2em;font-family:${SC};font-size:.86em;letter-spacing:.1em;color:${MUTED};line-height:1.4}
${t} .sect{font-family:${SCRIPT};font-weight:400;font-size:2.4em;line-height:1.1;margin-bottom:.35em}
${t} .sched{margin:0 auto 1em;max-width:18em}
${t} .sched li{padding:.28em 0}
${t} .sched li+li{border-top:.15mm solid rgba(31,43,70,.18)}
${t} .sched .t{display:block;font-family:${SC};letter-spacing:.14em;font-size:.86em;color:${MUTED}}
${t} .sched .i{display:block;font-style:italic;font-size:1.12em}
${t} .label{font-family:${SC};letter-spacing:.18em;font-size:.82em;color:${MUTED};font-weight:500}
${t} .map{font-family:${SC};letter-spacing:.06em;font-size:.9em;margin-top:.2em}
${t} .notes{margin-top:1em;font-style:italic;font-size:1em;line-height:1.4}
${t} .notes p+p{margin-top:.5em}
${t}.std{padding:calc(14*var(--u)) calc(18*var(--u))}
${t}.std .mono{display:none}
${t}.std .kicker{font-family:${SC};letter-spacing:.32em;font-size:1em;color:${MUTED}}
${t}.std .names{font-size:3.3em;margin:.08em 0 .12em}
${t}.std .names .name,${t}.std .names .amp{display:inline-block}
${t}.std .names .amp{font-size:.5em;padding:0 .25em}
${t}.std .when::before{margin:.1em auto .5em}
${t}.std .date{font-size:1.25em}
${t}.std .place{font-style:italic;font-size:1.1em;margin-top:.2em}
${t}.std .follow{font-family:${SC};letter-spacing:.14em;font-size:.78em;color:${MUTED};margin-top:.9em}
${t}.det{padding:calc(14*var(--u)) calc(13*var(--u))}
${t}.det .sect{font-size:2.2em;margin-bottom:.15em}
${t}.det .blk{margin-top:.75em}
${t}.det .blk>.label{display:flex;align-items:center;gap:.7em;justify-content:center;margin-bottom:.25em}
${t}.det .blk>.label::before,${t}.det .blk>.label::after{content:"";flex:0 0 1.6em;height:.15mm;background:${INK};opacity:.5}
${t}.det .date,${t}.det .venue{font-size:1em}
${t}.det .time,${t}.det .addr,${t}.det .replyto,${t}.det .rnote,${t}.det .replyby{font-size:.92em}
${t}.det .when::before{display:none}
${t}.det .sched{margin-bottom:0}
${t}.det .sched li{padding:.12em 0;display:flex;gap:.6em;justify-content:center;align-items:baseline;border:0}
${t}.det .sched .t,${t}.det .sched .i{display:inline;font-size:.92em}
${t}.det .notes{margin-top:0;font-size:.92em}
${t}.env{padding:calc(34*var(--u)) calc(14*var(--u)) calc(14*var(--u));padding-inline-start:44%}
${t}.env .from{position:absolute;top:calc(9*var(--u));inset-inline-start:calc(11*var(--u));display:flex;gap:.6em;align-items:flex-start;text-align:start}
${t}.env .mono.tiny{width:3em;height:3em;flex:none}
${t}.env .ret{font-family:${SC};font-size:.78em;letter-spacing:.06em;line-height:1.35;color:${MUTED};padding-top:.25em}
${t}.env .fit{text-align:start}
${t}.env .guest{font-family:${SCRIPT};font-size:2.05em;line-height:1.15;margin-bottom:.15em}
${t}.env .gaddr{font-family:${SC};font-size:1.1em;letter-spacing:.06em;line-height:1.45}
`,
};
