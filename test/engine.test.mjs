// Engine tests: validation, every output, dates and time zones, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, EVENTS } from '../skills/invitation-md/scripts/lib/validate.mjs';
import { renderInvitation, renderSaveTheDate, renderDetails, renderEnvelopes, renderPreview } from '../skills/invitation-md/scripts/lib/render.mjs';
import { renderRsvp, scriptJson } from '../skills/invitation-md/scripts/lib/rsvp.mjs';
import { notesToHtml, textDir, langDir, esc, initial, safeHttpUrl } from '../skills/invitation-md/scripts/lib/text.mjs';
import { formatTime, formatDateLong, offsetLabel, zonedInstant, icsFor, dateParts } from '../skills/invitation-md/scripts/lib/dates.mjs';
import { csvToRecipients } from '../skills/invitation-md/scripts/lib/csv.mjs';
import { SIZES, SIZE_IDS, ENVELOPE_IDS, ENVELOPES, POSTCARD } from '../skills/invitation-md/scripts/lib/sizes.mjs';
import { THEMES, THEME_IDS, RECOMMEND } from '../skills/invitation-md/scripts/themes/index.mjs';
import { LANGS } from '../skills/invitation-md/scripts/lib/i18n.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
export const base = {
  event: 'wedding',
  honourees: ['Ada', 'Ben'],
  date: '2027-06-12',
  time: '16:00',
  timezone: 'Europe/Lisbon',
  venue: { name: 'The Glasshouse', address: '1 Garden Row\nTown' },
  rsvp: { method: 'email', email: 'rsvp@example.com', by: '2027-05-01' },
};
const guests = [{ name: 'Cleo Park', address1: '2 Hill Road', city: 'Town', postcode: 'AB1 2CD' }];

test('there are at least five examples, every one valid, with Portuguese and Arabic among them', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f), { baseDir: path.join(root, 'examples') }).errors, [], f);
  const langs = examples.map((f) => load(f).lang || 'en');
  assert.ok(langs.some((l) => l.startsWith('pt')), 'a Portuguese example');
  assert.ok(langs.some((l) => l.startsWith('ar')), 'an Arabic example');
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  for (const key of REQUIRED) {
    const doc = { ...base };
    delete doc[key];
    assert.match(validate(doc).errors.join(), new RegExp(`"${key}" is required`), key);
  }
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, hosts: 'x'.repeat(161) }).errors.join(), /161 characters; the limit is 160/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, size: 'a3' }).errors.join(), /"size" is "a3"/);
  assert.match(validate({ ...base, envelope: 'c5' }).errors.join(), /"envelope" is "c5"/);
  assert.match(validate({ ...base, event: 'funeral' }).errors.join(), /"event" is "funeral"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.equal(validate({ ...base, lang: 'de' }).warnings.length, 1);
  assert.match(validate({ ...base, honourees: [] }).errors.join(), /1 to 4 names/);
  assert.match(validate({ ...base, honourees: ['A', ' '] }).errors.join(), /honourees\[1\]/);
  assert.match(validate({ ...base, age: 4.5 }).errors.join(), /"age"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: dates, times, zones, venue, schedule, rsvp, photo', () => {
  assert.match(validate({ ...base, date: '2027-02-30' }).errors.join(), /real day/);
  assert.match(validate({ ...base, time: '4pm' }).errors.join(), /HH:MM/);
  assert.match(validate({ ...base, timezone: 'Mars/Olympus' }).errors.join(), /IANA/);
  assert.match(validate({ ...base, venue: { address: 'x' } }).errors.join(), /"venue.name" is required/);
  assert.match(validate({ ...base, venue: { name: 'x', map_url: 'javascript:alert(1)' } }).errors.join(), /map_url/);
  assert.match(validate({ ...base, schedule: [{ time: '16:00' }] }).errors.join(), /schedule\[0\].item/);
  assert.match(validate({ ...base, schedule: Array(9).fill({ item: 'x' }) }).errors.join(), /up to 8/);
  assert.match(validate({ ...base, rsvp: { method: 'post' } }).errors.join(), /"rsvp.method"/);
  assert.match(validate({ ...base, rsvp: { method: 'email', email: 'not an email' } }).errors.join(), /rsvp.email/);
  assert.match(validate({ ...base, rsvp: { method: 'link', url: 'http://example.com' } }).errors.join(), /https/);
  assert.match(validate({ ...base, rsvp: { method: 'link', url: 'javascript:alert(1)' } }).errors.join(), /https/);
  assert.match(validate({ ...base, rsvp: { ...base.rsvp, by: '2027-07-01' } }).errors.join(), /after the event date/);
  assert.match(validate({ ...base, rsvp: { ...base.rsvp, max_party: 20 } }).errors.join(), /max_party/);
  assert.match(validate({ ...base, photo: 'javascript:alert(1)' }).errors.join(), /"photo"/);
  assert.match(validate({ ...base, photo: 'me.exe' }).errors.join(), /"photo"/);
  assert.match(validate({ ...base, photo: 'missing.jpg' }, { baseDir: os.tmpdir() }).errors.join(), /does not exist/);
  assert.equal(validate({ ...base, photo: 'https://example.com/a.jpg' }).warnings.length, 1, 'asks for alt text');
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/invitation-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/invitation-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/invitation-md.schema.json to skills/invitation-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.size.enum, SIZE_IDS);
  assert.deepEqual(schema.properties.envelope.enum, ENVELOPE_IDS);
  assert.deepEqual(schema.properties.event.enum, EVENTS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
  assert.deepEqual(Object.keys(RECOMMEND), EVENTS);
});

test('notes: paragraphs, lists and line breaks', () => {
  const html = notesToHtml('First line\nsecond line\n\n- one\n- two\n\nLast.');
  assert.equal(html, '<p dir="auto">First line<br>second line</p>\n<ul><li dir="auto">one</li><li dir="auto">two</li></ul>\n<p dir="auto">Last.</p>');
  assert.equal(notesToHtml(''), '');
});

test('dates and times follow the language; time zones give the right offset', () => {
  assert.equal(formatTime('16:00', 'en-US'), '4:00 PM');
  assert.equal(formatTime('00:00', 'en-GB'), '00:00');
  assert.equal(formatTime('16:00', 'pt-PT'), '16:00');
  assert.match(formatDateLong('2027-09-18', 'pt-PT'), /sábado, 18 de setembro de 2027/);
  assert.equal(offsetLabel('2027-06-12', '16:00', 'Europe/Lisbon'), 'GMT+1');
  assert.match(offsetLabel('2027-01-12', '16:00', 'Europe/Lisbon'), /^GMT(\+0)?$/);
  assert.equal(new Date(zonedInstant('2027-06-12', '16:00', 'America/New_York')).toISOString(), '2027-06-12T20:00:00.000Z');
  assert.deepEqual(dateParts('2027-11-06', 'en-US').order, ['month', 'day', 'year']);
  assert.deepEqual(dateParts('2027-11-06', 'en-GB').order, ['day', 'month', 'year']);
  const ics = icsFor({ title: 'A, B; C', date: '2027-06-12', time: '16:00', end_time: '01:00', timezone: 'Europe/Lisbon', uid: 'x@y' });
  assert.match(ics, /DTSTART:20270612T150000Z/);
  assert.match(ics, /DTEND:20270613T000000Z/, 'an end before the start rolls to the next day');
  assert.match(ics, /SUMMARY:A\\, B\\; C/);
});

test('invitation: front, and a back only when there is something for it', () => {
  for (const theme of THEME_IDS) {
    for (const size of SIZE_IDS) {
      const html = renderInvitation(base, { theme, size });
      const s = SIZES[size].invitation;
      assert.match(html, new RegExp(`@page\\{size:${s.w}mm ${s.h}mm;margin:0\\}`));
      assert.equal((html.match(/<article class="card /g) || []).length, 1, 'no back without schedule, notes, map or photo');
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>Ada &amp; Ben<\/title>/);
    }
  }
  const full = renderInvitation({ ...base, schedule: [{ time: '16:00', item: 'Vows' }] });
  assert.equal((full.match(/<article class="card /g) || []).length, 2);
  assert.match(full, /class="card inv back/);
  assert.equal((renderInvitation({ ...base, notes: 'x' }, { back: false }).match(/<article/g) || []).length, 1);
});

test('save-the-date, details and envelopes have their own page sizes', () => {
  assert.match(renderSaveTheDate(base), new RegExp(`@page\\{size:${POSTCARD.w}mm ${POSTCARD.h}mm`));
  assert.match(renderSaveTheDate(base), /Save the date/);
  assert.match(renderDetails(base, { size: 'a5' }), /@page\{size:105mm 148mm/);
  assert.match(renderDetails(base), /Europe|Lisbon \(GMT\+1\)/);
  for (const env of ENVELOPE_IDS) {
    const html = renderEnvelopes(base, [...guests, { name: 'Dev Rao', address: 'Flat 2 | 3 Pier St' }], { envelope: env });
    assert.match(html, new RegExp(`@page\\{size:${ENVELOPES[env].w}mm ${ENVELOPES[env].h}mm`));
    assert.equal((html.match(/<article class="card env/g) || []).length, 2);
    assert.match(html, /Flat 2<br>3 Pier St/);
  }
  assert.throws(() => renderEnvelopes(base, []), /guest list/);
});

test('rsvp page: email mode composes mailto, link mode posts to the given URL, nothing else', () => {
  const email = renderRsvp(base);
  assert.match(email, /<form id="reply" class="form" action="mailto:rsvp@example.com\?subject=/);
  assert.match(email, /enctype="text\/plain"/);
  assert.match(email, /This page stores nothing/);
  assert.match(email, /href="data:text\/calendar;charset=utf-8,BEGIN%3AVCALENDAR/);
  assert.match(email, /<meta name="robots" content="noindex">/);
  const link = renderRsvp({ ...base, rsvp: { method: 'link', url: 'https://forms.example.com/x' } });
  assert.match(link, /action="https:\/\/forms.example.com\/x" method="post">/);
  assert.doesNotMatch(link, /action="mailto:/);
  for (const html of [email, link]) assert.doesNotMatch(html, /fetch\(|XMLHttpRequest|localStorage|sendBeacon/);
  assert.equal(scriptJson({ a: '</script><b>' }), '{"a":"\\u003c/script\\u003e\\u003cb\\u003e"}');
});

test('preview: one front per theme, with labels', () => {
  const html = renderPreview(base);
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['party'] }).match(/<figure/g) || []).length, 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  assert.equal(initial('  ليلى'), 'ل');
  assert.equal(initial('émile'), 'É');
  const doc = { ...base, lang: 'ar', honourees: ['ليلى', 'عمر'], hosts: 'عائلتا الحسيني والنجّار' };
  assert.deepEqual(validate(doc).errors, []);
  for (const html of [renderInvitation(doc), renderSaveTheDate(doc), renderDetails(doc), renderRsvp(doc), renderEnvelopes(doc, guests)]) {
    assert.match(html, /<html lang="ar" dir="rtl"/);
    assert.match(html, /Aref\+Ruqaa|Amiri|Reem\+Kufi/, 'loads Arabic fonts');
  }
  assert.match(renderInvitation(doc), /<span class="name">ليلى<\/span> <span class="amp">و<\/span>/);
  assert.match(renderInvitation(doc), /يتشرّفون بدعوتكم/);
  const jp = renderInvitation({ ...base, honourees: ['さくら', 'Дмитрий'] });
  assert.match(jp, /さくら/);
  assert.match(jp, /Дмитрий/);
  assert.doesNotMatch(jp, /Aref\+Ruqaa/, 'no Arabic fonts without Arabic text');
});

test('every language table has every key', () => {
  const keys = Object.keys(LANGS.en).sort();
  for (const [lang, table] of Object.entries(LANGS)) {
    assert.deepEqual(Object.keys(table).sort(), keys, lang);
    assert.deepEqual(Object.keys(table.lead).sort(), [...EVENTS].sort(), `${lang}.lead`);
  }
});

test('a local photo is embedded as a data URI, so the file stays self-contained', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'invitation-md-photo-'));
  fs.writeFileSync(path.join(dir, 'p.svg'), '<svg xmlns="http://www.w3.org/2000/svg" width="4" height="3"/>');
  const doc = { ...base, photo: 'p.svg', photo_alt: 'A lake' };
  assert.deepEqual(validate(doc, { baseDir: dir }).errors, []);
  const html = renderInvitation(doc, { baseDir: dir });
  assert.match(html, /<img src="data:image\/svg\+xml;base64,[^"]+" alt="A lake">/);
  assert.match(renderSaveTheDate(doc, { baseDir: dir }), /has-photo/);
  assert.equal(safeHttpUrl('javascript:alert(1)'), '');
});

test('guest CSV: quoted commas, a name column, extra cells rejected', () => {
  const g = csvToRecipients('name,address1,city\n"Hart, Clem",1 Row,Town\n');
  assert.deepEqual(g, [{ name: 'Hart, Clem', address1: '1 Row', city: 'Town' }]);
  assert.throws(() => csvToRecipients('first,last\nA,B\n'), /"name" column/);
});

test('every theme has an id, label, mood, fonts, tokens, art and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css', 'rsvpCss']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && Array.isArray(t.arabicFonts));
    assert.equal(typeof t.art.monogram, 'function');
    assert.equal(typeof t.art.frame, 'function');
    for (const k of ['bg', 'paper', 'ink', 'muted', 'accent', 'line', 'f-display', 'f-text', 'f-label']) assert.ok(t.tokens[k], `${id}.tokens.${k}`);
    for (const css of [t.css, t.rsvpCss]) {
      for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) {
        assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
      }
    }
  }
});
