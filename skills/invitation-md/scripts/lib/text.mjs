// Text helpers: HTML escaping, text direction, safe URLs, notes to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;
const ARABIC = /\p{Script=Arabic}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

/** True when the text holds Arabic letters (the page then loads Arabic fonts). */
export function hasArabic(text) {
  return ARABIC.test(String(text ?? ''));
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

/** A web link is safe when it is http or https. Anything else returns ''. */
export function safeHttpUrl(value) {
  const s = String(value ?? '').trim();
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

/** The link as people read it: no scheme, no trailing slash. */
export function shortUrl(value) {
  return String(value ?? '').replace(/^https?:\/\//i, '').replace(/\/$/, '');
}

export const EMAIL = /^[^\s@<>"'(),;:\\[\]]+@[^\s@<>"'(),;:\\[\]]+\.[^\s@<>"'(),;:\\[\]]+$/;

/** Split text on new lines into trimmed, non-empty lines. */
export function lines(text) {
  return String(text ?? '').replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
}

/** The first letter of a name, as a person reads it (one grapheme). */
export function initial(name) {
  const s = String(name ?? '').trim();
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  for (const { segment } of seg.segment(s)) {
    if (/\p{L}|\p{N}/u.test(segment)) return segment.toLocaleUpperCase();
  }
  return '';
}

const BULLET = /^[-*•]\s+/;

/**
 * Turn rough notes into safe HTML.
 * A blank line starts a new paragraph. A block where every line starts with
 * "- " becomes a list. A single newline inside a paragraph becomes <br>.
 */
export function notesToHtml(notes) {
  const blocks = String(notes ?? '').replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n/);
  const out = [];
  for (const block of blocks) {
    const ls = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!ls.length) continue;
    if (ls.every((l) => BULLET.test(l))) {
      out.push(`<ul>${ls.map((l) => `<li dir="auto">${esc(l.replace(BULLET, ''))}</li>`).join('')}</ul>`);
    } else {
      out.push(`<p dir="auto">${ls.map(esc).join('<br>')}</p>`);
    }
  }
  return out.join('\n');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}
