#!/usr/bin/env node
// program-md engine. Zero runtime dependencies. Node 20 or newer.
// The engine lives inside the skill folder, so a skill installed on its own
// (skills.sh or the plugin) carries the whole CLI.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from './lib/validate.mjs';
import { renderFormat, renderPreview, FORMATS } from './lib/render.mjs';
import { buildModel } from './lib/model.mjs';
import { PAPERS, PAPER_IDS, DEFAULT_PAPER } from './lib/papers.mjs';
import { formatClock, formatDuration } from './lib/timing.mjs';
import { slug } from './lib/text.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME, SUGGESTED } from './themes/index.mjs';

export const VERSION = '0.1.0';

const HELP = `program-md ${VERSION}: the running order and the people in, a printed programme out

Usage:
  program-md validate <programme.json>
  program-md render   <programme.json> [--format booklet|pages|sheet|web|all] [--theme <id>] [--paper a4|letter]
                      [--out file.html | --out-dir folder]
  program-md preview  <programme.json> [--themes a,b,c] [--paper a4|letter] [--out previews.html]
  program-md timing   <programme.json> [--json]
  program-md pdf      <file.html> [--out file.pdf]      (needs Playwright)
  program-md themes
  program-md help | --version

Formats: booklet (imposed sheets for saddle-stitch printing), pages (reading order),
         sheet (one portrait page), web (phone page), all (default: every format)
Themes:  ${THEME_IDS.join(', ')} (default ${DEFAULT_THEME})
Paper:   ${PAPER_IDS.join(', ')} (default ${DEFAULT_PAPER}); the booklet folds A4 to A5, or Letter to half-letter
Options:
  --no-webfonts   Do not link Google Fonts; use local fonts only.

Exit codes: 0 ok, 1 invalid input or failed command, 2 usage error.
`;

const FLAGS = new Set(['help', 'version', 'no-webfonts', 'json']);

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

function readDoc(file) {
  if (!file) throw new UsageError('Missing the programme JSON file.');
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (e) {
    throw new Error(`cannot read ${file}: ${e.code === 'ENOENT' ? 'no such file' : e.message}`);
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch (e) {
    throw new Error(`${file} is not valid JSON: ${e.message}`);
  }
}

/** Validate and print warnings; throw with every error listed. */
function checked(file) {
  const doc = readDoc(file);
  const { errors, warnings } = validate(doc);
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

const stem = (file) => path.basename(file).replace(/\.json$/i, '');

function option(value, allowed, name) {
  if (value === undefined) return undefined;
  if (value === true || !allowed.includes(value)) throw new UsageError(`--${name} needs one of: ${allowed.join(', ')}`);
  return value;
}

export async function run(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const [cmd, file] = args._;
  if (args.version || cmd === 'version') return void process.stdout.write(`${VERSION}\n`);
  if (!cmd || args.help || cmd === 'help') return void process.stdout.write(HELP);
  const webfonts = !args['no-webfonts'];
  switch (cmd) {
    case 'validate': {
      const doc = checked(file);
      const m = buildModel(doc, { theme: THEMES[doc.theme || DEFAULT_THEME], paper: doc.paper });
      for (const w of m.warnings) process.stderr.write(`warning: ${w}\n`);
      process.stdout.write(`ok: ${file} is valid (${m.entries.length} entries, booklet of ${m.pageCount} pages on ${m.sheets.length} sheet${m.sheets.length === 1 ? '' : 's'}${m.showRunning ? `, ${m.runningLine}` : ''})\n`);
      return;
    }
    case 'render': {
      const doc = checked(file);
      const theme = option(args.theme, THEME_IDS, 'theme') || doc.theme || DEFAULT_THEME;
      const paper = option(args.paper, PAPER_IDS, 'paper') || doc.paper || DEFAULT_PAPER;
      const format = option(args.format, [...FORMATS, 'all'], 'format') || (args.out && typeof args.out === 'string' ? 'booklet' : 'all');
      if (args.out && args['out-dir']) throw new UsageError('Use --out for one file or --out-dir for a folder, not both.');
      if (args.out === true || args['out-dir'] === true) throw new UsageError('--out and --out-dir need a path.');
      if (format === 'all' && args.out) throw new UsageError('--out writes one file; pick a --format, or use --out-dir for every format.');
      const formats = format === 'all' ? FORMATS : [format];
      const dir = typeof args['out-dir'] === 'string' ? args['out-dir'] : path.dirname(file);
      for (const f of formats) {
        const out = typeof args.out === 'string' ? args.out : path.join(dir, `${stem(file)}-${f}.html`);
        write(out, renderFormat(doc, f, { theme, paper, webfonts }));
        process.stdout.write(`wrote ${out}: ${f}, theme ${theme}, paper ${PAPERS[paper].label}\n`);
      }
      return;
    }
    case 'preview': {
      const doc = checked(file);
      const themes = typeof args.themes === 'string' ? args.themes.split(',').map((s) => s.trim()).filter(Boolean) : SUGGESTED[doc.kind || 'concert'].filter((t) => THEME_IDS.includes(t));
      for (const t of themes) option(t, THEME_IDS, 'themes');
      const paper = option(args.paper, PAPER_IDS, 'paper');
      const out = typeof args.out === 'string' ? args.out : path.join(path.dirname(file), `${stem(file)}-previews.html`);
      write(out, renderPreview(doc, { themes, paper, webfonts }));
      process.stdout.write(`wrote ${out}: ${themes.length} theme preview${themes.length === 1 ? '' : 's'} (${themes.join(', ')})\n`);
      return;
    }
    case 'timing': {
      const doc = checked(file);
      const m = buildModel(doc, {});
      const t = m.timing;
      if (args.json) {
        process.stdout.write(JSON.stringify({ totalMinutes: t.total, performanceMinutes: t.performance, intervalMinutes: t.intervalMinutes, intervals: t.intervals, startMinutes: t.startMin, finishMinutes: t.finishMin, exact: t.exact }, null, 2) + '\n');
        return;
      }
      doc.items.forEach((it, i) => {
        const s = t.slots[i];
        if (!s) return void process.stdout.write(`\n${it.title}\n`);
        const at = s.start === null ? '     ' : formatClock(s.start, m.lang).padEnd(8);
        process.stdout.write(`  ${at}${formatDuration(s.minutes, m.L).padEnd(10)}${it.title || m.L.interval}\n`);
      });
      process.stdout.write(`\n${m.runningLine || `Total: ${formatDuration(t.total, m.L)}`}${m.event.endText ? `. ${m.L.endsAbout} ${m.event.endText}` : ''}\n`);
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

void slug;
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
