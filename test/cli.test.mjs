// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/invitation-md/scripts/invitation-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'invitation-md.mjs');
const ENGINE = path.join(root, 'skills', 'invitation-md', 'scripts', 'invitation-md.mjs');
const example = path.join(root, 'examples', 'harriet-and-samuel.json');
const guests = path.join(root, 'examples', 'harriet-and-samuel.csv');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'invitation-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const minimal = {
  event: 'birthday', honourees: ['Kit'], date: '2027-04-17', time: '11:00', timezone: 'America/Chicago',
  venue: { name: 'Park' }, rsvp: { method: 'email', email: 'kit@example.com' },
};

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label && t.mood));
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example, '--guests', guests]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid; 3 guests/);
  const bad = run(['validate', write('bad.json', { ...minimal, date: '2027-13-01', theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /3 problems/);
  const broken = run(['validate', write('broken.json', '{ "event": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(minimal))]);
  assert.equal(bom.status, 0, bom.stderr);
  const noName = run(['validate', example, '--guests', write('g.csv', 'who,city\nA,B\n')]);
  assert.equal(noName.status, 1);
  assert.match(noName.stderr, /"name" column/);
});

test('render one card; flags apply', () => {
  const out = path.join(tmp, 'out', 'inv.html');
  const r = run(['render', example, '--card', 'invitation', '--theme', 'deco', '--size', 'a5', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /invitation, theme deco, A5/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="card inv front theme-deco"/);
  assert.match(html, /@page\{size:148mm 210mm/);
  const env = path.join(tmp, 'env.html');
  const e = run(['render', example, '--card', 'envelopes', '--guests', guests, '--envelope', 'dl', '--out', env]);
  assert.equal(e.status, 0, e.stderr);
  assert.match(e.stdout, /DL \(220×110 mm\), 3 guests/);
});

test('render all writes every card into a folder next to the input', () => {
  const input = write('kit.json', minimal);
  const r = run(['render', input, '--guests', guests]);
  assert.equal(r.status, 0, r.stderr);
  for (const c of ['invitation', 'save-the-date', 'details', 'envelopes', 'rsvp']) assert.ok(fs.existsSync(path.join(tmp, 'kit-cards', `${c}.html`)), c);
  const dir = path.join(tmp, 'set');
  const n = run(['render', input, '--out-dir', dir]);
  assert.equal(n.status, 0);
  assert.match(n.stdout, /no --guests, so no envelopes/);
  assert.ok(!fs.existsSync(path.join(dir, 'envelopes.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview defaults to three themes chosen for the event', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /engraved, garden, deco/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.match(run(['preview', example, '--themes', 'party,minimal', '--out', out]).stdout, /2 theme previews/);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--card', 'poster']).status, 2);
  assert.equal(run(['render', example, '--card', 'envelopes']).status, 2);
  assert.equal(run(['render', example, '--size']).status, 2);
  assert.equal(run(['render', example, '--out', 'x.html']).status, 2);
  assert.equal(run(['preview', example, '--themes', 'neon']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
