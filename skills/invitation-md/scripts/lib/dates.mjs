// Dates, times and time zones. All formatting goes through Intl in the
// document's language, so "12 June 2027" becomes "12 de junho de 2027" in pt.

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Parse YYYY-MM-DD into { y, m, d }, or null when it is not a real day. */
export function parseDate(s) {
  const m = DATE.exec(String(s ?? ''));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return { y, m: mo, d };
}

/** Parse HH:MM (24 hour) into { h, mi }, or null. */
export function parseTime(s) {
  const m = TIME.exec(String(s ?? ''));
  return m ? { h: Number(m[1]), mi: Number(m[2]) } : null;
}

/** True when the IANA time zone name is known to this Node. */
export function validTimeZone(tz) {
  if (typeof tz !== 'string' || !tz) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** A locale Intl accepts; falls back to "en". */
export function locale(lang) {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf([lang]).length ? lang : 'en';
  } catch {
    return 'en';
  }
}

// Wall-clock values are formatted in UTC so the reader's own zone never shifts them.
const wall = (d, t = { h: 12, mi: 0 }) => Date.UTC(d.y, d.m - 1, d.d, t.h, t.mi);

/** "Saturday 12 June 2027" in the document language. */
export function formatDateLong(dateStr, lang) {
  const d = parseDate(dateStr);
  if (!d) return String(dateStr ?? '');
  return new Intl.DateTimeFormat(locale(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(wall(d));
}

/** "12 June 2027" without the weekday. */
export function formatDateShort(dateStr, lang) {
  const d = parseDate(dateStr);
  if (!d) return String(dateStr ?? '');
  return new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(wall(d));
}

/** Parts for big numeral layouts: day, month number, month name, year, weekday. */
export function dateParts(dateStr, lang) {
  const d = parseDate(dateStr);
  if (!d) return null;
  const loc = locale(lang);
  const f = (o) => new Intl.DateTimeFormat(loc, { ...o, timeZone: 'UTC' }).format(wall(d));
  return {
    day: f({ day: '2-digit' }),
    month: f({ month: '2-digit' }),
    monthName: f({ month: 'long' }),
    year: f({ year: 'numeric' }),
    weekday: f({ weekday: 'long' }),
    // The reading order of day, month and year in this language: US English puts the month first.
    order: new Intl.DateTimeFormat(loc, { day: '2-digit', month: '2-digit', year: '2-digit', timeZone: 'UTC' })
      .formatToParts(wall(d)).map((p) => p.type).filter((t) => ['day', 'month', 'year'].includes(t)),
  };
}

/** "4:00 PM" (en-US), "16:00" (en-GB, pt), in the document language. */
export function formatTime(timeStr, lang) {
  const t = parseTime(timeStr);
  if (!t) return String(timeStr ?? '');
  const loc = locale(lang);
  const h12 = /h1[12]/.test(new Intl.DateTimeFormat(loc, { hour: 'numeric' }).resolvedOptions().hourCycle || '');
  return new Intl.DateTimeFormat(loc, { hour: h12 ? 'numeric' : '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(Date.UTC(2000, 0, 1, t.h, t.mi));
}

/** Offset of a zone at an instant, in minutes east of UTC. */
function offsetMinutes(instant, tz) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(instant);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const asUtc = Date.UTC(Number(v.year), Number(v.month) - 1, Number(v.day), Number(v.hour) % 24, Number(v.minute));
  return Math.round((asUtc - instant) / 60000);
}

/** The UTC instant of a wall-clock date and time in a zone. */
export function zonedInstant(dateStr, timeStr, tz) {
  const d = parseDate(dateStr);
  const t = parseTime(timeStr) || { h: 0, mi: 0 };
  if (!d) return NaN;
  const guess = wall(d, t);
  let instant = guess - offsetMinutes(guess, tz) * 60000;
  instant = guess - offsetMinutes(instant, tz) * 60000;
  return instant;
}

/** "GMT+1" for the zone on that day. */
export function offsetLabel(dateStr, timeStr, tz) {
  const instant = zonedInstant(dateStr, timeStr, tz);
  if (Number.isNaN(instant)) return '';
  const part = new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(instant).find((p) => p.type === 'timeZoneName');
  return part ? part.value : '';
}

/** The city part of an IANA zone name: "Europe/Lisbon" -> "Lisbon". */
export function zoneCity(tz) {
  return String(tz ?? '').split('/').pop().replace(/_/g, ' ');
}

const icsText = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** A one-event iCalendar file, in UTC so every calendar app reads it the same way. */
export function icsFor({ title, date, time, end_time, timezone, location, description, url, uid }) {
  const start = zonedInstant(date, time, timezone);
  let end = end_time ? zonedInstant(date, end_time, timezone) : start + 4 * 3600000;
  if (end <= start) end += 24 * 3600000;
  const out = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//invitation-md//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${uid}`, `DTSTAMP:${stamp(start)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${icsText(title)}`,
  ];
  if (location) out.push(`LOCATION:${icsText(location)}`);
  if (description) out.push(`DESCRIPTION:${icsText(description)}`);
  if (url) out.push(`URL:${url}`);
  out.push('END:VEVENT', 'END:VCALENDAR');
  return out.join('\r\n') + '\r\n';
}
