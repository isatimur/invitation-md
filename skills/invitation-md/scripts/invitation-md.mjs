#!/usr/bin/env node
// invitation-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderInvitation, renderSaveTheDate, renderDetails, renderEnvelopes, renderPreview, OUTPUTS } from './lib/render.mjs';
import { renderRsvp } from './lib/rsvp.mjs';
import { csvToRecipients } from './lib/csv.mjs';
import { SIZES, SIZE_IDS, DEFAULT_SIZE, ENVELOPES, ENVELOPE_IDS, DEFAULT_ENVELOPE, POSTCARD } from './lib/sizes.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME, RECOMMEND } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `invitation-md ${VERSION}: event details to printed invitations and an RSVP page

Usage:
  invitation-md validate <event.json> [--guests guests.csv]
  invitation-md render   <event.json> [--card <card>] [--theme <id>] [--size 5x7|a5]
                         [--envelope dl|a7] [--guests guests.csv] [--no-back]
                         [--out file.html | --out-dir folder]
  invitation-md preview  <event.json> [--themes a,b,c] [--size 5x7|a5] [--out previews.html]
  invitation-md pdf      <file.html> [--out file.pdf]      (needs Playwright)
  invitation-md themes   [--json]
  invitation-md help | --version

Cards:  ${OUTPUTS.join(', ')}, all (default: all, into a folder)
        invitation     5×7 in or A5, front plus a back with the day's schedule
        save-the-date  4×6 in postcard
        details        4×6 in (with 5x7) or A6 (with a5)
        envelopes      one DL or A7 envelope per guest; needs --guests
        rsvp           a static web page; replies go by email or to your own form URL
Themes: ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Sizes:  ${SIZE_IDS.join(', ')} (default ${DEFAULT_SIZE}); envelopes ${ENVELOPE_IDS.join(', ')} (default ${DEFAULT_ENVELOPE})
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json', 'no-back']);

export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '-h') out.help = true;
    else if (a === '-v') out.version = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const key = eq === -1 ? a.slice(2) : a.slice(2, eq);
      if (eq !== -1) out[key] = a.slice(eq + 1);
      else if (!FLAGS.has(key) && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) out[key] = argv[++i];
      else out[key] = true;
    } else out._.push(a);
  }
  return out;
}

class UsageError extends Error {}

function readText(file, what) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${what} ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
}

function readDoc(file) {
  if (!file) throw new UsageError('Missing the event JSON file.');
  const text = readText(file, 'the event file');
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

function readGuests(file) {
  if (file === undefined) return null;
  if (file === true) throw new UsageError('--guests needs a CSV file with a "name" column.');
  const guests = csvToRecipients(readText(file, 'the guest list'));
  if (!guests.length) throw new Error(`${file}: no guests. Add one row per guest under the header row.`);
  guests.forEach((g, i) => {
    if (!g.name) throw new Error(`${file}: row ${i + 1} has no name`);
  });
  return guests;
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc, { baseDir: path.dirname(path.resolve(file)) });
  for (const w of warnings) process.stderr.write(`warning: ${w}\n`);
  if (errors.length) {
    throw new Error(`${file}: ${errors.length} problem${errors.length > 1 ? 's' : ''}\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  }
  return doc;
}

function write(out, content) {
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, content);
}

/** The output path next to the input: party.json -> party-invitation.html. */
const nextTo = (file, suffix) => path.join(path.dirname(file), path.basename(file).replace(/\.json$/i, '') + suffix);

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

function renderOne(card, doc, opts, guests) {
  switch (card) {
    case 'invitation': return renderInvitation(doc, opts);
    case 'save-the-date': return renderSaveTheDate(doc, opts);
    case 'details': return renderDetails(doc, opts);
    case 'envelopes': return renderEnvelopes(doc, guests, opts);
    default: return renderRsvp(doc, opts);
  }
}

function describe(card, opts, guests) {
  const size = SIZES[opts.size];
  if (card === 'invitation') return size.invitation.label;
  if (card === 'save-the-date') return POSTCARD.label;
  if (card === 'details') return size.details.label;
  if (card === 'envelopes') return `${ENVELOPES[opts.envelope].label}, ${guests.length} guest${guests.length === 1 ? '' : 's'}`;
  return 'web page';
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      checked(file);
      const guests = readGuests(args.guests);
      process.stdout.write(`ok: ${file} is valid${guests ? `; ${guests.length} guest${guests.length === 1 ? '' : 's'} in ${args.guests}` : ''}\n`);
      return;
    }
    case 'render': {
      const card = option(args.card, [...OUTPUTS, 'all'], 'card') || 'all';
      const doc = checked(file);
      const guests = readGuests(args.guests);
      const opts = {
        theme: option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME,
        size: option(args.size, SIZE_IDS, 'size') || doc.size || DEFAULT_SIZE,
        envelope: option(args.envelope, ENVELOPE_IDS, 'envelope') || doc.envelope || DEFAULT_ENVELOPE,
        webfonts,
        baseDir: path.dirname(path.resolve(file)),
      };
      if (args['no-back']) opts.back = false;
      if (card === 'envelopes' && !guests) throw new UsageError('--card envelopes needs --guests guests.csv');
      if (card !== 'all') {
        if (args['out-dir']) throw new UsageError('--out-dir is for --card all; use --out for one card.');
        const out = typeof args.out === 'string' ? args.out : nextTo(file, `-${card}.html`);
        write(out, renderOne(card, doc, opts, guests));
        process.stdout.write(`wrote ${out}: ${card}, theme ${opts.theme}, ${describe(card, opts, guests)}\n`);
        return;
      }
      if (args.out) throw new UsageError('--out is for one card; use --out-dir for --card all.');
      const dir = typeof args['out-dir'] === 'string' ? args['out-dir'] : nextTo(file, '-cards');
      const cards = OUTPUTS.filter((c) => c !== 'envelopes' || guests);
      for (const c of cards) {
        const out = path.join(dir, `${c}.html`);
        write(out, renderOne(c, doc, opts, guests));
        process.stdout.write(`wrote ${out}: ${c}, ${describe(c, opts, guests)}\n`);
      }
      process.stdout.write(`theme ${opts.theme}${guests ? '' : '; no --guests, so no envelopes'}\n`);
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string'
        ? args.themes.split(',').map((s) => s.trim()).filter(Boolean)
        : RECOMMEND[doc.event] || THEME_IDS.slice(0, 3);
      if (args.themes === true) throw new UsageError(`--themes needs a list such as ${THEME_IDS.slice(0, 3).join(',')}`);
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const size = option(args.size, SIZE_IDS, 'size');
      const out = typeof args.out === 'string' ? args.out : nextTo(file, '-previews.html');
      write(out, renderPreview(doc, { themes, size, webfonts, baseDir: path.dirname(path.resolve(file)) }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'pdf': {
      if (!file) throw new UsageError('Missing the HTML file.');
      if (!fs.existsSync(file)) throw new Error(`cannot read ${file}: no such file`);
      const { htmlToPdf } = await import('./lib/pdf.mjs');
      const out = typeof args.out === 'string' ? args.out : file.replace(/\.html?$/i, '') + '.pdf';
      const { pages } = await htmlToPdf(file, out);
      process.stdout.write(`wrote ${out}: ${pages} page${pages === 1 ? '' : 's'}\n`);
      return;
    }
    case 'themes': {
      if (args.json) {
        const list = THEME_IDS.map((id) => ({ id, label: THEMES[id].label, mood: THEMES[id].mood }));
        process.stdout.write(JSON.stringify(list, null, 2) + '\n');
      } else {
        for (const id of THEME_IDS) process.stdout.write(`${id.padEnd(10)} ${THEMES[id].label}: ${THEMES[id].mood}\n`);
      }
      return;
    }
    default:
      throw new UsageError(`Unknown command "${cmd}".`);
  }
}

/** Run the CLI and turn errors into exit codes. */
export async function main(argv) {
  process.stdout.on('error', (e) => {
    if (e.code === 'EPIPE') process.exit(0);
    throw e;
  });
  try {
    await run(argv);
  } catch (e) {
    if (e instanceof UsageError) {
      process.stderr.write(`${e.message}\n\n${HELP}`);
      process.exitCode = 2;
    } else {
      process.stderr.write(`error: ${e.message}\n`);
      process.exitCode = 1;
    }
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
