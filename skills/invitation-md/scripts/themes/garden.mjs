// Garden: a botanical card. Flowing script names, Lora text, fern-green ink,
// drawn leaf sprays in the corners, a leaf wreath monogram and soft blush washes.

import { laurel, branch, flower, text, monoText, letterSize, noise } from './svg.mjs';

const INK = '#2b4434';
const MUTED = '#5d7262';
const LEAF = '#58805f';
const SAGE = '#9bb59a';
const BLUSH = '#efc4c3';
const ROSE = '#b86f7c';
const PAPER = '#fafbf6';
const SCRIPT = '"Great Vibes","Aref Ruqaa","Snell Roundhand",cursive';
const SERIF = '"Lora","Noto Naskh Arabic","Iowan Old Style",Georgia,serif';

/** A garden rose: rings of petals, darker towards the heart. */
function rose(x, y, r) {
  return [
    flower(x, y, r, '#f3d0cf', ROSE, 7),
    flower(x, y, r * 0.72, BLUSH, ROSE, 6).replace(/<circle[^>]*>$/, ''),
    flower(x, y, r * 0.45, '#e09fa6', ROSE, 5),
  ].join('');
}

function spray(cls) {
  const berries = [[36, 24], [38.5, 21.5], [34, 21], [21, 7.5], [23.5, 5.5], [48, 18], [50, 20.5]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.05" fill="${ROSE}"/>`).join('');
  return `<svg class="spray ${cls}" viewBox="0 0 64 64" role="presentation">
${branch({ from: [4, 44], ctrl: [22, 30], to: [44, 38], n: 9, len: 8.5, wid: 3.8, leafAttrs: `fill="${SAGE}"`, stemAttrs: `stroke="${SAGE}" stroke-width=".55"`, spread: 55 })}
${branch({ from: [26, 4], ctrl: [44, 8], to: [58, 26], n: 8, len: 7.5, wid: 3.4, leafAttrs: `fill="${SAGE}" fill-opacity=".85"`, stemAttrs: `stroke="${SAGE}" stroke-width=".5"`, spread: 55 })}
${branch({ from: [0, 63], ctrl: [8, 12], to: [62, 2], n: 19, len: 12.5, wid: 5.2, leafAttrs: `fill="${LEAF}" fill-opacity=".93"`, stemAttrs: `stroke="${LEAF}" stroke-width=".8"` })}
${branch({ from: [14, 34], ctrl: [14, 16], to: [30, 4], n: 7, len: 7, wid: 3, leafAttrs: `fill="${INK}" fill-opacity=".8"`, stemAttrs: `stroke="${INK}" stroke-width=".45" stroke-opacity=".75"` })}
${rose(24, 20, 8.5)}${rose(44, 12, 5.6)}${flower(10, 40, 4.4, '#f6dcd9', ROSE)}${flower(33, 31, 3.4, '#f6dcd9', ROSE)}
${berries}
</svg>`;
}

function monogram(m) {
  const size = letterSize(m, 46, 36, 27);
  return `<svg viewBox="0 0 100 100" role="presentation">
${laurel({ cx: 50, cy: 50, r: 41, from: 186, to: 350, n: 14, len: 10, wid: 4.2, attrs: `fill="${LEAF}" fill-opacity=".9"`, stem: `stroke="${LEAF}" stroke-width=".6"` })}
${laurel({ cx: 50, cy: 50, r: 41, from: 174, to: 10, n: 14, len: 10, wid: 4.2, attrs: `fill="${SAGE}"`, stem: `stroke="${SAGE}" stroke-width=".6"` })}
${flower(50, 91, 6.5, BLUSH, ROSE)}${flower(41, 89, 3.6, '#f6dcd9', ROSE)}${flower(59, 89, 3.6, '#f6dcd9', ROSE)}
${text(50, 48, monoText(m), `font-family='${SCRIPT.replace(/"/g, '')}' font-size="${size}" fill="${INK}"`)}
</svg>`;
}

function frame(kind) {
  if (kind === 'envelope') return spray('br');
  return spray('tl') + spray('br');
}

const t = '.theme-garden';
const CAPS = `font-family:${SERIF};font-size:.76em;font-weight:500;letter-spacing:.2em;text-transform:uppercase`;
const WASH = `radial-gradient(60% 42% at 96% 2%,rgba(239,196,195,.55),rgba(239,196,195,0) 70%),radial-gradient(55% 40% at 2% 98%,rgba(155,181,154,.38),rgba(155,181,154,0) 70%)`;

export default {
  id: 'garden',
  label: 'Garden botanical',
  mood: 'Flowing script, Lora text, drawn leaf sprays and a leaf wreath in fern green and blush. Garden weddings, baby showers, spring parties.',
  fonts: ['Great+Vibes', 'Lora:ital,wght@0,400;0,500;0,600;1,400;1,500'],
  arabicFonts: ['Aref+Ruqaa:wght@400;700', 'Noto+Naskh+Arabic:wght@400;500;600'],
  art: { monogram, frame },
  tokens: {
    bg: '#dfe7dc', paper: PAPER, ink: INK, muted: MUTED, accent: ROSE, line: 'rgba(43,68,52,.2)',
    'f-display': SCRIPT, 'f-text': SERIF, 'f-label': SERIF, track: '.18em', case: 'uppercase', input: '#fff', names: INK, button: LEAF, radius: '999px',
  },
  rsvpCss: `
${t} .sheet{background-image:${WASH},${noise(0.03)};border-radius:6px}
${t} .sheet>.art .spray{position:absolute;width:min(46%,250px);height:auto}
${t} .sheet>.art .tl{top:-8px;inset-inline-start:-8px}
${t} .sheet>.art .br{bottom:-8px;inset-inline-end:-8px;transform:rotate(180deg)}
${t} .hero{padding-top:clamp(70px,16vw,110px)}
${t} .hero .mono{width:110px;height:110px}
${t} .names .amp{font-size:.6em;color:${ROSE}}
${t} .when .time{font-style:italic}
${t} input[type=text],${t} select,${t} textarea{border-radius:10px}
${t} .choice label{border-radius:12px}
${t} .form{padding-bottom:120px}
`,
  css: `
${t}{background-color:${PAPER};background-image:${WASH},${noise(0.035)};color:${INK};font-family:${SERIF};text-align:center;
  padding:calc(24*var(--u)) calc(15*var(--u)) calc(22*var(--u))}
${t} .art .spray{position:absolute;width:calc(50*var(--u));height:calc(50*var(--u))}
${t} .art .tl{top:calc(-3*var(--u));left:calc(-3*var(--u))}
${t} .art .br{bottom:calc(-3*var(--u));right:calc(-3*var(--u));transform:rotate(180deg)}
${t} .mono{width:6.6em;height:6.6em;margin:0 auto .8em}
${t} .mono.small{width:4.6em;height:4.6em}
${t} .hosts{${CAPS};color:${MUTED};line-height:1.6}
${t} .lead{font-style:italic;font-size:1.05em;line-height:1.4;max-width:19em;margin:.3em auto 0}
${t} .names{font-family:${SCRIPT};font-weight:400;font-size:3.7em;line-height:1.05;margin:.2em 0 .15em;color:${INK}}
${t} .names:lang(ar){line-height:1.75;font-size:3em}
${t} .names .name{display:block}
${t} .names .amp{display:block;font-family:${SCRIPT};font-size:.55em;line-height:1.1;color:${ROSE}}
${t} .names .comma{display:none}
${t} .ageline{font-style:italic;color:${ROSE};font-size:1.1em}
${t} .when{margin-top:.7em}
${t} .date{${CAPS};font-size:.86em;color:${INK}}
${t} .time{font-style:italic;font-size:1em;margin-top:.15em}
${t} .where{margin-top:.8em}
${t} .venue{font-weight:600;font-size:1.02em}
${t} .addr{font-size:.92em;color:${MUTED};line-height:1.4}
${t} .dress{margin-top:.7em;font-style:italic;font-size:.95em;color:${ROSE}}
${t} .reply{margin-top:1em;${CAPS};font-size:.68em;color:${MUTED};line-height:1.6}
${t} .sect{font-family:${SCRIPT};font-weight:400;font-size:2.7em;line-height:1;margin-bottom:.35em}
${t} .sched{display:inline-block;text-align:start;margin-bottom:.9em}
${t} .sched li{display:flex;gap:.9em;align-items:baseline;padding:.2em 0}
${t} .sched .t{flex:none;min-width:3.6em;${CAPS};font-size:.72em;color:${ROSE};text-align:end}
${t} .sched .i{font-size:1.02em}
${t} .label{${CAPS};color:${ROSE};margin-bottom:.2em}
${t} .map{font-size:.88em;margin-top:.2em;color:${LEAF}}
${t} .notes{margin-top:.9em;font-style:italic;font-size:.95em;line-height:1.45}
${t} .notes p+p{margin-top:.5em}
${t}.std{padding:calc(14*var(--u)) calc(24*var(--u))}
${t}.std .art .spray{width:calc(42*var(--u));height:calc(42*var(--u))}
${t}.std .mono{display:none}
${t}.std .kicker{${CAPS};color:${ROSE};font-size:.82em}
${t}.std .names{font-size:3.6em;margin:.1em 0 .1em}
${t}.std .names .name,${t}.std .names .amp{display:inline-block}
${t}.std .names .amp{padding:0 .2em}
${t}.std .when{margin-top:.2em}
${t}.std .date{font-size:1em}
${t}.std .place{font-style:italic;margin-top:.25em}
${t}.std .follow{${CAPS};font-size:.62em;color:${MUTED};margin-top:1em}
${t}.det{padding:calc(16*var(--u)) calc(12*var(--u)) calc(15*var(--u))}
${t}.det .art .spray{width:calc(36*var(--u));height:calc(36*var(--u))}
${t}.det .mono{display:none}
${t}.det .sect{font-size:2.5em;margin-bottom:.1em}
${t}.det .blk{margin-top:.6em}
${t}.det .date{font-size:.78em}
${t}.det .time,${t}.det .addr,${t}.det .replyby,${t}.det .replyto,${t}.det .rnote,${t}.det .dress{font-size:.9em}
${t}.det .dress{margin:0;color:${INK}}
${t}.det .sched{margin:0}
${t}.det .sched li{padding:.05em 0}
${t}.det .notes{margin:0;font-size:.88em}
${t}.env{padding:calc(30*var(--u)) calc(14*var(--u)) calc(16*var(--u));padding-inline-start:34%}
${t}.env .art .spray{width:calc(44*var(--u));height:calc(44*var(--u))}
${t}.env .from{position:absolute;top:calc(10*var(--u));inset-inline-start:calc(11*var(--u));display:flex;gap:.7em;align-items:center;text-align:start}
${t}.env .mono.tiny{width:3.6em;height:3.6em;flex:none}
${t}.env .ret{font-size:.8em;line-height:1.45;color:${MUTED}}
${t}.env .fit{text-align:start}
${t}.env .guest{font-family:${SCRIPT};font-size:2.6em;line-height:1.1;margin-bottom:.1em}
${t}.env .gaddr{font-size:1.05em;line-height:1.45}
`,
};
