// Small SVG drawing helpers for the themes: leaves, laurels, branches, flowers,
// starbursts, sunrays and confetti. Everything is drawn from numbers; the only
// user text that reaches an SVG is the monogram, and it goes through esc().

import { esc, hasArabic } from '../lib/text.mjs';

const f = (n) => Number(n.toFixed(2));
const rad = (deg) => (deg * Math.PI) / 180;

/** Deterministic random numbers (mulberry32), so every render is the same. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A leaf with its base at (x, y), pointing at angle (degrees, 0 = up). */
export function leaf(x, y, len, wid, angle, attrs = '') {
  const w = wid / 2;
  return `<path d="M0 0C${f(w)} ${f(-len * 0.25)} ${f(w)} ${f(-len * 0.7)} 0 ${f(-len)}C${f(-w)} ${f(-len * 0.7)} ${f(-w)} ${f(-len * 0.25)} 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})" ${attrs}/>`;
}

/** Leaves along a circular arc, alternating in and out. Angles in degrees, 0 = top, clockwise. */
export function laurel({ cx, cy, r, from, to, n, len, wid, attrs = '', stem = '' }) {
  const out = [];
  if (stem) {
    const a0 = rad(from - 90);
    const a1 = rad(to - 90);
    const large = Math.abs(to - from) > 180 ? 1 : 0;
    const sweep = to > from ? 1 : 0;
    out.push(`<path d="M${f(cx + r * Math.cos(a0))} ${f(cy + r * Math.sin(a0))}A${r} ${r} 0 ${large} ${sweep} ${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))}" fill="none" ${stem}/>`);
  }
  for (let i = 0; i < n; i++) {
    const t = from + ((to - from) * (i + 0.5)) / n;
    const a = rad(t - 90);
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const dir = to > from ? 1 : -1;
    const side = i % 2 ? 1 : -1;
    out.push(leaf(x, y, len, wid, t + dir * 90 + side * 32, attrs));
  }
  return out.join('');
}

/** A point and its tangent angle on a quadratic Bézier curve. */
function quad(p0, p1, p2, t) {
  const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI + 90 };
}

/** A curved stem with leaves on both sides, smaller towards the tip. */
export function branch({ from, ctrl, to, n, len, wid, leafAttrs = '', stemAttrs = '', spread = 48 }) {
  const out = [`<path d="M${f(from[0])} ${f(from[1])}Q${f(ctrl[0])} ${f(ctrl[1])} ${f(to[0])} ${f(to[1])}" fill="none" ${stemAttrs}/>`];
  for (let i = 0; i < n; i++) {
    const t = 0.12 + (0.84 * i) / Math.max(1, n - 1);
    const q = quad(from, ctrl, to, t);
    const k = 1 - t * 0.45;
    const side = i % 2 ? 1 : -1;
    out.push(leaf(q.x, q.y, len * k, wid * k, q.angle + side * spread, leafAttrs));
  }
  const tip = quad(from, ctrl, to, 1);
  out.push(leaf(tip.x, tip.y, len * 0.6, wid * 0.6, tip.angle, leafAttrs));
  return out.join('');
}

/** A small five-petal flower. */
export function flower(x, y, r, petal, centre, petals = 5) {
  const out = [];
  for (let i = 0; i < petals; i++) {
    const a = (360 / petals) * i;
    out.push(`<ellipse cx="0" cy="${f(-r * 0.55)}" rx="${f(r * 0.42)}" ry="${f(r * 0.6)}" transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" fill="${petal}"/>`);
  }
  out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.24)}" fill="${centre}"/>`);
  return out.join('');
}

/** A star polygon: points alternate between rOuter and rInner. */
export function star(cx, cy, rOuter, rInner, points, attrs = '', rot = 0) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? rInner : rOuter;
    const a = rad(rot - 90 + (180 / points) * i);
    pts.push(`${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}" ${attrs}/>`;
}

/** Straight rays from r0 to r1 around a centre, between two angles (0 = up). */
export function rays(cx, cy, r0, r1, count, from, to, attrs = '') {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = rad(from - 90 + ((to - from) * i) / Math.max(1, count - 1));
    out.push(`<line x1="${f(cx + r0 * Math.cos(a))}" y1="${f(cy + r0 * Math.sin(a))}" x2="${f(cx + r1 * Math.cos(a))}" y2="${f(cy + r1 * Math.sin(a))}" ${attrs}/>`);
  }
  return out.join('');
}

/** Confetti pieces in a box, away from a clear zone. */
export function confetti({ w, h, n, seed, colours, clear, size = 3 }) {
  const r = rng(seed);
  const out = [];
  let tries = 0;
  while (out.length < n && tries < n * 30) {
    tries++;
    const x = r() * w;
    const y = r() * h;
    if (clear && x > clear.x0 && x < clear.x1 && y > clear.y0 && y < clear.y1) continue;
    const c = colours[Math.floor(r() * colours.length)];
    const s = size * (0.6 + r() * 0.8);
    const rot = f(r() * 360);
    const kind = Math.floor(r() * 4);
    if (kind === 0) out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 0.45)}" fill="${c}"/>`);
    else if (kind === 1) out.push(`<rect x="${f(x - s * 0.5)}" y="${f(y - s * 0.18)}" width="${f(s)}" height="${f(s * 0.36)}" rx="${f(s * 0.18)}" fill="${c}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`);
    else if (kind === 2) out.push(`<path d="M${f(x - s * 0.7)} ${f(y)}q${f(s * 0.35)} ${f(-s * 0.5)} ${f(s * 0.7)} 0t${f(s * 0.7)} 0" fill="none" stroke="${c}" stroke-width="${f(s * 0.22)}" stroke-linecap="round" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`);
    else out.push(star(x, y, s * 0.6, s * 0.26, 5, `fill="${c}"`, Number(rot)));
  }
  return out.join('');
}

/** The monogram letters as one string. Arabic letters get spaces so they do not join. */
export function monoText(m, joiner = '') {
  const letters = m.letters || [];
  return letters.join(letters.some((l) => hasArabic(l)) ? ' ' : joiner);
}

/** An SVG <text> with the letters escaped. */
export function text(x, y, value, attrs) {
  return `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" ${attrs}>${esc(value)}</text>`;
}

/** A faint paper-fibre noise as a CSS background image. */
export function noise(alpha = 0.05, freq = 0.85) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Size of monogram letters by count, in the units of a 100-wide viewBox. */
export function letterSize(m, one, two, three) {
  const n = (m.letters || []).length;
  return n <= 1 ? one : n === 2 ? two : three;
}
