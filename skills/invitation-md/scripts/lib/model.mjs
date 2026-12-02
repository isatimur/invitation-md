// Turn an event document into the plain-text values every output uses.
// Nothing here is escaped: render.mjs and rsvp.mjs escape at the point of output.

import fs from 'node:fs';
import path from 'node:path';
import { labels, fill } from './i18n.mjs';
import { langDir, lines, initial, safeHttpUrl, shortUrl } from './text.mjs';
import { formatDateLong, formatDateShort, formatTime, dateParts, parseTime, offsetLabel, zoneCity } from './dates.mjs';
import { PHOTO_EXT } from './validate.mjs';

const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' };

/** A photo as an https URL or a data URI, so every output stays one file. */
export function photoSrc(photo, baseDir) {
  if (!photo) return '';
  if (/^https:\/\//i.test(photo)) return safeHttpUrl(photo);
  if (!PHOTO_EXT.test(photo)) return '';
  const file = path.resolve(baseDir || process.cwd(), photo);
  const ext = path.extname(file).slice(1).toLowerCase();
  const data = fs.readFileSync(file);
  return `data:${MIME[ext]};base64,${data.toString('base64')}`;
}

/** Guest rows from CSV into a name and address lines. */
export function guestLines(g) {
  const parts = g.address ? lines(String(g.address).replace(/\s*\|\s*/g, '\n')) : [];
  for (const k of ['address1', 'address2', 'address3']) if (g[k]) parts.push(g[k]);
  const cityLine = [g.city, g.region, g.postcode].filter(Boolean).join(' ');
  if (cityLine) parts.push(cityLine);
  if (g.country) parts.push(g.country);
  return { name: g.name || '', lines: parts };
}

export function model(doc, { baseDir } = {}) {
  const lang = doc.lang || 'en';
  const L = labels(lang);
  const names = (doc.honourees || []).map((n) => String(n).trim());
  const hosts = doc.hosts ? String(doc.hosts).trim() : '';
  const lead = doc.invite_line || (L.lead[doc.event] || L.lead.wedding)[hosts ? 0 : 1];
  const letters = doc.monogram ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(doc.monogram.trim())].map((s) => s.segment) : names.map(initial).filter(Boolean).slice(0, 3);
  const time = formatTime(doc.time, lang);
  const venue = doc.venue || {};
  const mapUrl = safeHttpUrl(venue.map_url);
  const rsvp = doc.rsvp || {};
  const replyTo = rsvp.method === 'link' ? shortUrl(rsvp.url) : rsvp.email || '';
  const by = rsvp.by ? formatDateShort(rsvp.by, lang) : '';
  return {
    lang,
    dir: langDir(lang),
    L,
    event: doc.event,
    names,
    and: L.and,
    title: names.join(` ${L.and} `),
    letters,
    age: Number.isInteger(doc.age) ? String(doc.age) : '',
    ageLine: Number.isInteger(doc.age) ? fill(L.age, { age: doc.age }) : '',
    hosts,
    lead,
    dateLong: doc.date_text || formatDateLong(doc.date, lang),
    dateShort: formatDateShort(doc.date, lang),
    parts: dateParts(doc.date, lang),
    time,
    timeText: doc.time_text || fill(L.at, { time }),
    offset: offsetLabel(doc.date, doc.time, doc.timezone),
    city: zoneCity(doc.timezone),
    venue: {
      name: venue.name || '',
      address: lines(venue.address),
      city: venue.city || '',
      mapUrl,
      mapShort: shortUrl(mapUrl),
    },
    dress: doc.dress_code || '',
    schedule: (doc.schedule || []).map((s) => ({ time: parseTime(s.time) ? formatTime(s.time, lang) : s.time || '', item: s.item })),
    replyBy: by ? fill(L.replyBy, { date: by }) : L.reply,
    replyTo,
    replyLine: [by ? fill(L.replyBy, { date: by }) : L.reply, replyTo ? fill(L.replyTo, { to: replyTo }) : ''].filter(Boolean).join(' '),
    rsvpNote: rsvp.note || '',
    notes: doc.notes || '',
    photo: doc.photo ? { src: photoSrc(doc.photo, baseDir), alt: doc.photo_alt || '' } : null,
    returnLines: lines(doc.return_address),
    stdNote: doc.save_the_date_note || L.toFollow,
  };
}
