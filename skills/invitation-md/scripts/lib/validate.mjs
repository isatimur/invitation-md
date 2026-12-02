// Validate an event document. Zero dependencies: this mirrors
// schema/invitation-md.schema.json, and test/engine.test.mjs keeps the two in step.

import fs from 'node:fs';
import path from 'node:path';
import { THEME_IDS } from '../themes/index.mjs';
import { SIZE_IDS, ENVELOPE_IDS } from './sizes.mjs';
import { charCount, EMAIL, safeHttpUrl } from './text.mjs';
import { parseDate, parseTime, validTimeZone } from './dates.mjs';
import { knownLang } from './i18n.mjs';

export const EVENTS = ['wedding', 'birthday', 'baby-shower', 'dinner', 'launch'];
export const LIMITS = {
  hosts: 160, invite_line: 160, date_text: 80, time_text: 60, dress_code: 60, notes: 600,
  photo: 2000, photo_alt: 200, monogram: 3, return_address: 240, save_the_date_note: 120,
};
export const REQUIRED = ['event', 'honourees', 'date', 'time', 'timezone', 'venue', 'rsvp'];
const FIELDS = [
  '$schema', 'lang', 'theme', 'size', 'envelope', 'event', 'hosts', 'honourees', 'age', 'invite_line',
  'date', 'time', 'end_time', 'timezone', 'date_text', 'time_text', 'venue', 'dress_code', 'schedule',
  'rsvp', 'notes', 'photo', 'photo_alt', 'monogram', 'return_address', 'save_the_date_note',
];
const VENUE = { name: 100, address: 240, city: 60, map_url: 2000 };
const RSVP = ['by', 'method', 'email', 'url', 'note', 'max_party'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
export const PHOTO_EXT = /\.(jpe?g|png|webp|gif|svg)$/i;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';

/**
 * Check a document. Returns { errors, warnings }; errors block rendering.
 * baseDir, when given, is where a local photo path is looked up.
 */
export function validate(doc, { baseDir } = {}) {
  const errors = [];
  const warnings = [];
  if (!isObj(doc)) return { errors: ['the file must hold one JSON object'], warnings };
  const err = (m) => errors.push(m);

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) err(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  for (const key of REQUIRED) if (doc[key] === undefined || doc[key] === '') err(`"${key}" is required`);

  for (const key of ['$schema', 'lang', 'theme', 'size', 'envelope', 'event', 'date', 'time', 'end_time', 'timezone', ...Object.keys(LIMITS)]) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') err(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (typeof doc[key] === 'string' && charCount(doc[key]) > max) err(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }

  if (typeof doc.event === 'string' && !EVENTS.includes(doc.event)) err(`"event" is "${doc.event}"; use one of: ${EVENTS.join(', ')}`);
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.size === 'string' && !SIZE_IDS.includes(doc.size)) err(`"size" is "${doc.size}"; use one of: ${SIZE_IDS.join(', ')}`);
  if (typeof doc.envelope === 'string' && !ENVELOPE_IDS.includes(doc.envelope)) err(`"envelope" is "${doc.envelope}"; use one of: ${ENVELOPE_IDS.join(', ')}`);
  if (typeof doc.lang === 'string') {
    if (!LANG.test(doc.lang)) err(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-PT" or "ar"`);
    else if (!knownLang(doc.lang)) warnings.push(`"lang" is "${doc.lang}": the engine's own words (such as "Save the date") stay in English. Set "invite_line" to your own words.`);
  }

  if (doc.honourees !== undefined) {
    if (!Array.isArray(doc.honourees) || doc.honourees.length < 1 || doc.honourees.length > 4) {
      err('"honourees" must be a list of 1 to 4 names, e.g. ["Ana", "Rui"]');
    } else {
      doc.honourees.forEach((n, i) => {
        if (!isText(n)) err(`"honourees[${i}]" must be a non-empty name`);
        else if (charCount(n) > 60) err(`"honourees[${i}]" has ${charCount(n)} characters; the limit is 60`);
      });
    }
  }
  if (doc.age !== undefined && !(Number.isInteger(doc.age) && doc.age >= 0 && doc.age <= 130)) err('"age" must be a whole number from 0 to 130');

  if (typeof doc.date === 'string' && !parseDate(doc.date)) err(`"date" is "${doc.date}"; use a real day as YYYY-MM-DD, e.g. "2027-06-12"`);
  for (const key of ['time', 'end_time']) {
    if (typeof doc[key] === 'string' && !parseTime(doc[key])) err(`"${key}" is "${doc[key]}"; use 24-hour HH:MM, e.g. "16:00"`);
  }
  if (typeof doc.timezone === 'string' && !validTimeZone(doc.timezone)) err(`"timezone" is "${doc.timezone}"; use an IANA zone such as "Europe/Lisbon" or "America/New_York"`);

  if (doc.venue !== undefined) {
    if (!isObj(doc.venue)) err('"venue" must be an object with "name" and "address"');
    else {
      for (const key of Object.keys(doc.venue)) if (!(key in VENUE)) err(`unknown field "venue.${key}" (allowed: ${Object.keys(VENUE).join(', ')})`);
      if (!isText(doc.venue.name)) err('"venue.name" is required');
      for (const [key, max] of Object.entries(VENUE)) {
        const v = doc.venue[key];
        if (v === undefined) continue;
        if (typeof v !== 'string') err(`"venue.${key}" must be text`);
        else if (charCount(v) > max) err(`"venue.${key}" has ${charCount(v)} characters; the limit is ${max}`);
      }
      if (typeof doc.venue.map_url === 'string' && !safeHttpUrl(doc.venue.map_url)) err('"venue.map_url" must start with https:// or http://');
    }
  }

  if (doc.schedule !== undefined) {
    if (!Array.isArray(doc.schedule) || doc.schedule.length > 8) err('"schedule" must be a list of up to 8 items: [{ "time": "16:00", "item": "Ceremony" }]');
    else {
      doc.schedule.forEach((s, i) => {
        if (!isObj(s)) return err(`"schedule[${i}]" must be an object with "time" and "item"`);
        for (const key of Object.keys(s)) if (!['time', 'item'].includes(key)) err(`unknown field "schedule[${i}].${key}" (allowed: time, item)`);
        if (!isText(s.item)) err(`"schedule[${i}].item" is required`);
        else if (charCount(s.item) > 80) err(`"schedule[${i}].item" has ${charCount(s.item)} characters; the limit is 80`);
        if (s.time !== undefined && (typeof s.time !== 'string' || charCount(s.time) > 20)) err(`"schedule[${i}].time" must be text of up to 20 characters, e.g. "16:00"`);
      });
    }
  }

  if (doc.rsvp !== undefined) {
    const r = doc.rsvp;
    if (!isObj(r)) err('"rsvp" must be an object, e.g. { "by": "2027-05-01", "method": "email", "email": "rsvp@example.com" }');
    else {
      for (const key of Object.keys(r)) if (!RSVP.includes(key)) err(`unknown field "rsvp.${key}" (allowed: ${RSVP.join(', ')})`);
      if (!['email', 'link'].includes(r.method)) err('"rsvp.method" must be "email" or "link"');
      if (r.method === 'email' && !(typeof r.email === 'string' && EMAIL.test(r.email))) err('"rsvp.email" must be an email address when "rsvp.method" is "email"');
      if (r.email !== undefined && !(typeof r.email === 'string' && EMAIL.test(r.email))) err(`"rsvp.email" is "${r.email}"; use an address such as rsvp@example.com`);
      if (r.method === 'link' && !(typeof r.url === 'string' && /^https:\/\//i.test(r.url) && safeHttpUrl(r.url))) err('"rsvp.url" must be an https:// address when "rsvp.method" is "link"');
      if (r.url !== undefined && !(typeof r.url === 'string' && safeHttpUrl(r.url))) err('"rsvp.url" must start with https://');
      if (r.by !== undefined) {
        if (!parseDate(r.by)) err(`"rsvp.by" is "${r.by}"; use a real day as YYYY-MM-DD`);
        else if (parseDate(doc.date) && r.by > doc.date) err(`"rsvp.by" (${r.by}) is after the event date (${doc.date})`);
      }
      if (r.note !== undefined && (typeof r.note !== 'string' || charCount(r.note) > 200)) err('"rsvp.note" must be text of up to 200 characters');
      if (r.max_party !== undefined && !(Number.isInteger(r.max_party) && r.max_party >= 1 && r.max_party <= 12)) err('"rsvp.max_party" must be a whole number from 1 to 12');
    }
  }

  if (typeof doc.photo === 'string' && doc.photo) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(doc.photo) && !/^[a-z]:[\\/]/i.test(doc.photo)) {
      if (!/^https:\/\//i.test(doc.photo) || !safeHttpUrl(doc.photo)) err('"photo" must be an https:// address or a path to a local .jpg, .png, .webp, .gif or .svg file');
    } else if (!PHOTO_EXT.test(doc.photo)) {
      err(`"photo" is "${doc.photo}"; use a .jpg, .png, .webp, .gif or .svg file`);
    } else if (baseDir && !fs.existsSync(path.resolve(baseDir, doc.photo))) {
      err(`"photo": ${doc.photo} does not exist next to the event file`);
    }
    if (!doc.photo_alt) warnings.push('"photo" has no "photo_alt": add a few words that say what the photo shows, for screen readers.');
  }

  if (typeof doc.monogram === 'string' && doc.monogram.trim() === '') err('"monogram" must not be blank; leave it out to use the initials');
  if (isText(doc.notes) && charCount(doc.notes) > 360) warnings.push(`"notes" has ${charCount(doc.notes)} characters; on the small cards the text shrinks to fit.`);
  return { errors, warnings };
}
