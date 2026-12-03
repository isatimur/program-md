// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/program-md/scripts/program-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'program-md.mjs');
const ENGINE = path.join(root, 'skills', 'program-md', 'scripts', 'program-md.mjs');
const example = path.join(root, 'examples', 'orchestra-concert.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'program-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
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

test('validate: ok exits 0 and reports the booklet; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid \(7 entries, booklet of 8 pages on 2 sheets, Running time: 1 h 42 min/);
  const bad = run(['validate', write('bad.json', { event: { title: '' }, items: [], theme: 'neon', extra: 1 })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /4 problems/);
  assert.match(bad.stderr, /unknown field "extra"/);
  const broken = run(['validate', write('broken.json', '{ "event": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + '{"event":{"title":"T"},"items":[{"title":"A","minutes":2}]}')]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render with no flags writes all four formats next to the input', () => {
  const input = write('night.json', { event: { title: 'Night', webUrl: 'https://example.com/n' }, items: [{ title: 'A', minutes: 3 }] });
  const r = run(['render', input]);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['booklet', 'pages', 'sheet', 'web']) assert.ok(fs.existsSync(path.join(tmp, `night-${f}.html`)), f);
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('render --out-dir writes every format into a folder; --format and --theme apply', () => {
  const dir = path.join(tmp, 'out dir');
  const r = run(['render', example, '--out-dir', dir, '--theme', 'jazz', '--paper', 'letter']);
  assert.equal(r.status, 0, r.stderr);
  const files = fs.readdirSync(dir).sort();
  assert.deepEqual(files, ['orchestra-concert-booklet.html', 'orchestra-concert-pages.html', 'orchestra-concert-sheet.html', 'orchestra-concert-web.html']);
  assert.match(r.stdout, /theme jazz, paper US Letter/);
  const booklet = fs.readFileSync(path.join(dir, files[0]), 'utf8');
  assert.match(booklet, /theme-jazz/);
  assert.match(booklet, /@page\{size:279.4mm 215.9mm/);
  const one = path.join(tmp, 'one.html');
  assert.equal(run(['render', example, '--format', 'web', '--out', one]).status, 0);
  assert.match(fs.readFileSync(one, 'utf8'), /data-format="web"/);
});

test('timing prints the clock slots and the sentence; --json gives numbers', () => {
  const r = run(['timing', example]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /19:30\s+4 min\s+Overture/);
  assert.match(r.stdout, /Running time: 1 h 42 min, including one 20 min interval\. Ends about 21:12/);
  const j = JSON.parse(run(['timing', example, '--json']).stdout);
  assert.equal(j.totalMinutes, 102);
  assert.equal(j.intervals, 1);
});

test('preview shows the three suggested themes for the kind, or the ones you name', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /3 theme previews \(concert, jazz, recital\)/);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 3);
  assert.equal(run(['preview', example, '--themes', 'memorial,jazz', '--out', out]).status, 0);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure/g) || []).length, 2);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--paper']).status, 2);
  assert.equal(run(['render', example, '--format', 'poster']).status, 2);
  assert.equal(run(['render', example, '--format', 'all', '--out', 'x.html']).status, 2);
  assert.equal(run(['render', example, '--out', 'a.html', '--out-dir', 'b']).status, 2);
  assert.equal(run(['pdf']).status, 2);
});

test('pdf of a missing file exits 1 with a clear message', () => {
  const r = run(['pdf', 'nope.html']);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no such file/);
});
