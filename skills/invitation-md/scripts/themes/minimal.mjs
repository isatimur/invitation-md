// Minimal: a modern card. Big Instrument Serif names and date numerals,
// tracked Jost captions, flush-left on bright paper, one cobalt dot.

import { text, monoText } from './svg.mjs';

const INK = '#141414';
const MUTED = '#5e5e5a';
const PAPER = '#f8f8f6';
const COBALT = '#2436c4';
const SERIF = '"Instrument Serif","IBM Plex Sans Arabic","Didot","Bodoni 72",Georgia,serif';
const SANS = '"Jost","IBM Plex Sans Arabic","Futura","Avenir Next","Helvetica Neue",Arial,sans-serif';

function monogram(m) {
  const letters = m.letters || [];
  const fam = `font-family='${SERIF.replace(/"/g, '')}' font-style="italic" fill="${INK}"`;
  let body;
  if (letters.length === 2) {
    body = `<line x1="16" y1="84" x2="84" y2="16" stroke="${INK}" stroke-width=".8"/>${text(33, 35, letters[0], `${fam} font-size="44"`)}${text(67, 67, letters[1], `${fam} font-size="44"`)}`;
  } else {
    body = text(50, 50, monoText(m, ' '), `${fam} font-size="${letters.length > 2 ? 30 : 52}"`);
  }
  return `<svg viewBox="0 0 100 100" role="presentation"><rect x="1" y="1" width="98" height="98" fill="none" stroke="${INK}" stroke-width="1.1"/>${body}<circle cx="91" cy="9" r="3.2" fill="${COBALT}"/></svg>`;
}

function frame(kind) {
  if (kind === 'rsvp') return '';
  if (kind === 'envelope') return `<svg class="dot" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="${COBALT}"/></svg>`;
  return `<svg class="dot" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="${COBALT}"/></svg>`;
}

const t = '.theme-minimal';
const CAPS = `font-family:${SANS};font-size:.74em;font-weight:500;letter-spacing:.2em;text-transform:uppercase`;

export default {
  id: 'minimal',
  label: 'Modern minimal',
  mood: 'Large serif names and date numerals, small tracked captions, flush left, one cobalt dot. City weddings, launches, design-minded hosts.',
  fonts: ['Instrument+Serif:ital@0;1', 'Jost:wght@300;400;500;600'],
  arabicFonts: ['IBM+Plex+Sans+Arabic:wght@300;400;500;600'],
  art: { monogram, frame },
  tokens: {
    bg: '#e4e5e1', paper: PAPER, ink: INK, muted: MUTED, accent: COBALT, line: 'rgba(20,20,20,.18)',
    'f-display': SERIF, 'f-text': SANS, 'f-label': SANS, track: '.2em', case: 'uppercase', input: '#fff', names: INK,
  },
  rsvpCss: `
${t} body{font-weight:300}
${t} .hero{text-align:start}
${t} .hero .mono{margin:0 0 28px;width:64px;height:64px}
${t} .lead{margin:0}
${t} .names{font-size:clamp(52px,13vw,92px);line-height:.95}
${t} .names .amp{font-style:italic}
${t} .links{justify-content:flex-start}
${t} .venue{font-weight:500}
${t} .form h2{font-size:clamp(34px,8vw,48px)}
${t} button{background:${COBALT}}
`,
  css: `
${t}{background:${PAPER};color:${INK};font-family:${SANS};font-weight:300;text-align:start;padding:calc(12*var(--u)) calc(12*var(--u)) calc(11*var(--u))}
${t} .art .dot{position:absolute;width:calc(3*var(--u));height:calc(3*var(--u));top:calc(12*var(--u));inset-inline-end:calc(12*var(--u))}
${t} .fit>.in{margin:0;min-height:100%;display:flex;flex-direction:column}
${t} .mono{width:3.6em;height:3.6em;margin-bottom:1.6em;flex:none}
${t} .mono.small{width:3em;height:3em;margin-bottom:1em}
${t} .hosts,${t} .lead{${CAPS};line-height:1.6;max-width:24em}
${t} .lead{color:${MUTED}}
${t} .names{font-family:${SERIF};font-weight:400;font-size:5.2em;line-height:.96;margin:.3em 0 .1em;letter-spacing:-.015em}
${t} .names.n-long{font-size:4.2em}
${t} .names .name:first-child{display:block}
${t} .names .amp{font-style:italic;color:${COBALT};padding-inline-end:.08em}
${t} .ageline{font-family:${SERIF};font-style:italic;font-size:1.6em}
${t} .when{margin-top:auto;padding-top:1.4em}
${t} .datebig{display:flex;gap:.18em;font-family:${SERIF};font-size:3.4em;line-height:1;border-top:.25mm solid ${INK};padding-top:.18em;margin-bottom:.12em}
${t} .datebig span+span::before{content:"/";color:${COBALT};font-style:italic;padding-inline-end:.18em}
${t} .date{${CAPS};color:${INK}}
${t} .time{font-size:.95em;color:${MUTED}}
${t} .where{margin-top:.9em}
${t} .venue{font-weight:500;font-size:1em}
${t} .addr{font-size:.92em;color:${MUTED};line-height:1.4}
${t} .dress{margin-top:.6em;font-size:.92em}
${t} .reply{margin-top:1em;padding-top:.7em;border-top:.15mm solid rgba(20,20,20,.3);font-size:.82em;color:${MUTED}}
${t} .sect{font-family:${SERIF};font-weight:400;font-size:2.8em;line-height:1;margin-bottom:.5em}
${t} .sched li{display:flex;gap:1em;padding:.35em 0;border-top:.15mm solid rgba(20,20,20,.25);font-size:1em}
${t} .sched .t{flex:none;width:4.6em;font-weight:500;font-variant-numeric:tabular-nums}
${t} .label{${CAPS};color:${COBALT};margin-bottom:.3em}
${t}.back .where{margin-top:1.4em}
${t} .map{font-size:.9em;text-decoration:underline;text-underline-offset:.2em}
${t} .notes{margin-top:1.2em;font-size:.95em;line-height:1.45}
${t} .notes p+p{margin-top:.5em}
${t}.std{padding:calc(11*var(--u)) calc(12*var(--u))}
${t}.std .art .dot{top:auto;bottom:calc(11*var(--u))}
${t}.std .fit>.in{display:grid;grid-template-columns:1fr auto;column-gap:calc(8*var(--u));align-content:space-between}
${t}.std .in>*{grid-column:1}
${t}.std .mono{width:3em;height:3em;margin-bottom:.8em}
${t}.std .kicker{${CAPS};color:${COBALT}}
${t}.std .names{font-size:3.6em;margin-top:.2em}
${t}.std .when{grid-column:2;grid-row:1 / span 8;margin:0;padding:0;align-self:center;text-align:end}
${t}.std .datebig{flex-direction:column;gap:0;border:0;padding:0;font-size:3.5em;line-height:.92;margin:0}
${t}.std .datebig span+span::before{content:none}
${t}.std .datebig .m{color:${COBALT};font-style:italic}
${t}.std .date{display:none}
${t}.std .place{font-weight:500;margin-top:.6em}
${t}.std .follow{font-size:.85em;color:${MUTED};margin-top:.2em}
${t}.det{padding:calc(11*var(--u)) calc(10*var(--u)) calc(10*var(--u)) calc(12*var(--u))}
${t}.det .art .dot{top:calc(11*var(--u));inset-inline-end:calc(10*var(--u))}
${t}.det .mono{display:none}
${t}.det .sect{font-size:2.6em;margin-bottom:.3em}
${t}.det .blk{padding:.5em 0 .55em;border-top:.15mm solid rgba(20,20,20,.3)}
${t}.det .blk .label{margin-bottom:.15em}
${t}.det .date{${CAPS};font-size:.8em;letter-spacing:.12em}
${t}.det .sched li{border:0;padding:.08em 0}
${t}.det .notes{margin:0;font-size:.9em}
${t}.det .time,${t}.det .addr,${t}.det .replyby,${t}.det .replyto,${t}.det .rnote,${t}.det .dress{font-size:.9em;margin:0}
${t}.env{padding:calc(12*var(--u)) calc(16*var(--u)) calc(14*var(--u));padding-inline-start:42%}
${t}.env .art .dot{width:calc(4*var(--u));height:calc(4*var(--u));top:calc(10*var(--u));inset-inline-end:calc(12*var(--u))}
${t}.env .from{position:absolute;top:calc(10*var(--u));inset-inline-start:calc(12*var(--u))}
${t}.env .mono.tiny{display:none}
${t}.env .ret{${CAPS};font-size:.66em;line-height:1.7;color:${MUTED}}
${t}.env .fit>.in{min-height:0;margin-top:auto;margin-bottom:0}
${t}.env .guest{font-family:${SERIF};font-size:2.6em;line-height:1.05;margin-bottom:.25em}
${t}.env .gaddr{font-size:1.05em;line-height:1.5}
`,
};
