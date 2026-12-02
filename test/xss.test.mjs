// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, every output and every theme;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderInvitation, renderSaveTheDate, renderDetails, renderEnvelopes, renderPreview } from '../skills/invitation-md/scripts/lib/render.mjs';
import { renderRsvp } from '../skills/invitation-md/scripts/lib/rsvp.mjs';
import { THEME_IDS } from '../skills/invitation-md/scripts/themes/index.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '</textarea><b onmouseover=alert(1)>x</b>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

const base = {
  event: 'wedding',
  honourees: ['Ada', 'Ben'],
  date: '2027-06-12',
  time: '16:00',
  timezone: 'Europe/Lisbon',
  venue: { name: 'V', address: 'A', city: 'C', map_url: 'https://example.com/map' },
  rsvp: { method: 'email', email: 'rsvp@example.com', by: '2027-05-01', note: 'N' },
  schedule: [{ time: '16:00', item: 'I' }],
  notes: 'N',
};

/** Put a value into one text field, addressed as "key" or "key.sub" or "key[0].sub". */
function withField(field, value) {
  const doc = structuredClone(base);
  if (field === 'honourees') doc.honourees = [value, value];
  else if (field.startsWith('venue.')) doc.venue[field.slice(6)] = value;
  else if (field.startsWith('rsvp.')) doc.rsvp[field.slice(5)] = value;
  else if (field.startsWith('schedule.')) doc.schedule[0][field.slice(9)] = value;
  else doc[field] = value;
  return doc;
}

const FIELDS = [
  'hosts', 'honourees', 'invite_line', 'date_text', 'time_text', 'dress_code', 'notes', 'return_address',
  'save_the_date_note', 'monogram', 'photo_alt', 'venue.name', 'venue.address', 'venue.city', 'rsvp.note',
  'schedule.time', 'schedule.item',
];
const GUESTS = (v) => [{ name: v, address: v, city: v, country: v }];

/** Count the engine's own scripts; no tag carries an on* handler; no javascript: link. */
function assertSafe(html, label, scripts) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: only the engine's scripts`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    for (const [, attr, value] of tag.matchAll(/\s(href|src|action|formaction)="([^"]*)"/gi)) {
      assert.doesNotMatch(value, /^\s*(javascript|vbscript):/i, `${label}: ${attr}=${value.slice(0, 40)}`);
    }
  }
  assert.doesNotMatch(html, /<(img|iframe|b)\b(?![^>]*src="data:)/i, `${label}: injected tag`);
  assert.doesNotMatch(html.replace(/<svg[\s\S]*?<\/svg>/g, ''), /<svg\b/i, `${label}: injected svg`);
}

function allOutputs(doc, theme) {
  return [
    ['invitation', renderInvitation(doc, { theme }), 1],
    ['save-the-date', renderSaveTheDate(doc, { theme }), 1],
    ['details', renderDetails(doc, { theme }), 1],
    ['envelopes', renderEnvelopes(doc, GUESTS(doc.hosts || 'G'), { theme }), 1],
    ['rsvp', renderRsvp(doc, { theme }), 2],
  ];
}

test('attack strings in every field, output and theme are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      const doc = withField(field, attack);
      for (const theme of THEME_IDS) {
        for (const [name, html, scripts] of allOutputs(doc, theme)) assertSafe(html, `${field}/${theme}/${name}: ${attack}`, scripts);
      }
    }
  }
});

test('guest list values are escaped on envelopes', () => {
  for (const attack of ATTACKS) assertSafe(renderEnvelopes(base, GUESTS(attack)), `guest: ${attack}`, 1);
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderInvitation({ ...base, lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang', 1);
});

test('RSVP data in the page script cannot close the script element', () => {
  const html = renderRsvp(withField('honourees', '</script><script>alert(1)</script>'));
  const data = html.match(/<script type="application\/json" id="rsvp-data">([^]*?)<\/script>/)[1];
  assert.doesNotMatch(data, /</);
  assert.equal(JSON.parse(data).subject, 'RSVP: </script><script>alert(1)</script> & </script><script>alert(1)</script>');
});

test('unsafe links never reach an href, even when validation is skipped', () => {
  const doc = structuredClone(base);
  doc.venue.map_url = 'javascript:alert(1)';
  for (const theme of THEME_IDS) for (const [name, html, s] of allOutputs(doc, theme)) assertSafe(html, `map_url/${theme}/${name}`, s);
});

test('preview escapes too', () => {
  assertSafe(renderPreview(withField('honourees', ATTACKS[0])), 'preview', 1);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261202;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = structuredClone(base);
    doc.honourees = [text(10), text(10)];
    doc.hosts = text(12);
    doc.notes = text(40);
    doc.venue.name = text(8);
    doc.dress_code = text(6);
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      for (const [name, html, s] of allOutputs(doc, theme)) assertSafe(html, `case ${i} ${name}`, s);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
