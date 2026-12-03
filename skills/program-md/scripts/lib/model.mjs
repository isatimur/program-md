// Turn a validated document into a model the renderers share: formatted
// event details, timed entries, people, and the booklet pages.
//
// The booklet is paginated here, in Node, so the page count is known and tested
// without a browser. Each block gets an estimated height in "lines"; blocks fill
// a page until it is full. The browser then shrinks any page that still overflows,
// and `npm run print-check` fails when a page needs more than a small shrink.

import { labelsFor } from './labels.mjs';
import { PAPERS } from './papers.mjs';
import { bookletPageCount, imposition } from './impose.mjs';
import { computeTiming, formatClock, formatDate, formatDuration, parseClock, parseDate, runningTimeLine, zoneName } from './timing.mjs';
import { langDir, textWidth, safeUrl } from './text.mjs';

const BASE_LINES = 36; // body lines on an A5 page at the base size
const ROOM = 0.35; // a major block starts a new page when less than this share of the page is left

/** Body lines that fit on a page of this paper. */
export function pageCapacity(paper) {
  const p = PAPERS[paper];
  return BASE_LINES * (p.pageH / 210) / (p.pageW / 148.5);
}

/** How many lines a text takes at `cpl` letters per line. */
function wrap(text, cpl) {
  if (!text) return 0;
  return String(text).split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(textWidth(line) / cpl)), 0);
}

const proseLines = (text, cpl) => String(text || '').split(/\n[ \t]*\n/).reduce((n, p) => n + wrap(p.replace(/\s*\n\s*/g, ' '), cpl) + 0.5, 0);
const verseLines = (text, cpl) => String(text || '').split(/\n[ \t]*\n/).reduce((n, st) => n + wrap(st, cpl) + 0.6, 0);

function normalizeEntry(item, index, L, timing, { times, lang }) {
  const type = item.type || 'piece';
  const slot = timing.slots[index];
  const performers = Array.isArray(item.performers) ? item.performers.join(' · ') : item.performers || '';
  const entry = {
    index,
    type,
    title: item.title || (type === 'interval' ? L.interval : ''),
    subtitle: item.subtitle || '',
    by: item.by || '',
    performers,
    minutes: Number.isFinite(item.minutes) ? item.minutes : null,
    text: item.text || '',
    note: item.note || '',
    label: L.type[type] || '',
    durText: Number.isFinite(item.minutes) && item.minutes > 0 ? formatDuration(item.minutes, L) : '',
    startText: slot && slot.start !== null && times === 'clock' && type !== 'interval' ? formatClock(slot.start, lang) : '',
  };
  if (times === 'none' && type !== 'interval') entry.durText = '';
  return entry;
}

function normalizePeople(doc, L, kind) {
  const fallback = kind === 'play' ? L.peoplePlay : kind === 'ceremony' ? L.peopleCeremony : L.peopleConcert;
  return (doc.people || []).map((g, i) => ({
    id: `g${i}`,
    heading: g.heading || (i === 0 ? fallback : ''),
    members: g.members.map((m) => (typeof m === 'string' ? { name: m, role: '', bio: '' } : { name: m.name, role: m.role || '', bio: m.bio || '' })),
  }));
}

/** Block cost in lines, scaled by the theme's density. */
function costs(m, metrics) {
  // Numbers below were measured in a browser (concert theme, A5) and are then scaled per theme:
  // cpl is letters per body line, head the height of a block heading, sec a section heading,
  // gap the space after an entry, row a people row, cols the people columns.
  const { cpl, density, gap, cols, head = 3, sec = 6.4, row = 1.05, titleScale = 1 } = metrics;
  const titleCpl = (cpl * 0.62) / titleScale;
  return {
    glance: (rows) => (head + 0.3 + rows * 1.3) * density,
    welcome: (text) => (head + proseLines(text, cpl)) * density,
    contents: (n) => (head + 0.2 + n * 1.45) * density,
    section: (e) => (sec + (e.subtitle ? 1.1 : 0) + (wrap(e.title, titleCpl) - 1) * 1.8) * density,
    interval: () => 3.4 * density,
    entry: (e) => {
      let c = (e.label ? 0.9 : 0) + wrap(e.title, titleCpl) * 1.6 + (e.subtitle ? 1.1 : 0);
      if (e.by) c += wrap(e.by, cpl);
      if (e.performers) c += wrap(e.performers, cpl);
      if (e.note) c += 0.5 + proseLines(e.note, cpl);
      if (e.text) c += 0.6 + verseLines(e.text, cpl * 0.92);
      return (c + gap) * density;
    },
    groupHead: () => head * density,
    member: (p) => (p.bio ? (1.1 + proseLines(p.bio, cpl / cols) + 0.3) / cols : row / cols) * density,
    crew: () => (row + 0.05) * density,
    thanks: (text) => (head + proseLines(text, cpl)) * density,
  };
}

/** Fill pages with blocks. Returns an array of pages, each an array of blocks. */
export function paginate(blocks, capacity) {
  const pages = [[]];
  let used = 0;
  const fresh = () => {
    if (pages.at(-1).length) {
      pages.push([]);
      used = 0;
    }
  };
  blocks.forEach((b, i) => {
    const room = capacity - used;
    let need = b.cost;
    if (b.keep && blocks[i + 1]) need += blocks[i + 1].cost; // a heading never ends a page
    if (pages.at(-1).length && (need > room || (b.major && room < capacity * ROOM))) fresh();
    pages.at(-1).push(b);
    b.page = pages.length - 1;
    used += b.cost;
  });
  return pages;
}

/** Build the full model. `theme` supplies the metrics that size the blocks. */
export function buildModel(doc, { theme, paper } = {}) {
  const kind = doc.kind || 'concert';
  const lang = doc.lang || 'en';
  const paperId = paper || doc.paper || 'a4';
  const L = labelsFor(lang, doc.labels);
  const times = doc.times || (kind === 'ceremony' ? 'none' : 'durations');
  const ev = doc.event;
  const dateObj = parseDate(ev.date);
  const startMin = parseClock(ev.time);
  const timing = computeTiming(doc.items, startMin);
  const zone = ev.timezone && dateObj ? zoneName(ev.timezone, dateObj, lang) : '';
  const event = {
    title: ev.title,
    subtitle: ev.subtitle || '',
    organiser: ev.organiser || '',
    venue: ev.venue || '',
    address: ev.address || '',
    date: ev.date || '',
    time: ev.time || '',
    timezone: ev.timezone || '',
    dateText: dateObj ? formatDate(dateObj, lang) : '',
    timeText: startMin !== null ? formatClock(startMin, lang) + (zone ? ` ${zone}` : '') : '',
    endText: startMin !== null && timing.total > 0 ? formatClock(startMin + timing.total, lang) : '',
    webUrl: safeUrl(ev.webUrl),
  };
  let num = 0;
  const entries = doc.items.map((it, i) => {
    const e = normalizeEntry(it, i, L, timing, { times, lang });
    e.num = e.type === 'section' || e.type === 'interval' ? 0 : ++num;
    return e;
  });
  const groups = normalizePeople(doc, L, kind);
  const crew = (doc.crew || []).map((c) => ({ role: c.role, name: c.name }));
  const showRunning = (doc.runningTime ?? kind !== 'ceremony') && timing.total > 0;
  const model = {
    kind,
    lang,
    dir: langDir(lang),
    rtl: langDir(lang) === 'rtl',
    L,
    times,
    paper: paperId,
    event,
    timing,
    entries,
    groups,
    crew,
    welcome: doc.welcome || '',
    thanks: doc.acknowledgements || '',
    sponsors: doc.sponsors || [],
    kindLabel: kind === 'play' ? L.kindPlay : kind === 'ceremony' ? L.kindCeremony : L.kindConcert,
    runningLine: showRunning ? runningTimeLine(timing, L) : '',
    showRunning,
    warnings: [],
  };
  model.glance = glanceRows(model);
  if (theme) addPages(model, doc, theme);
  return model;
}

/** The rows of the "at a glance" box. */
function glanceRows(m) {
  const { L, event } = m;
  const rows = [];
  if (event.dateText) rows.push([L.date, event.dateText]);
  if (event.timeText) rows.push([L.time, event.timeText]);
  if (event.venue) rows.push([L.venue, event.address ? `${event.venue}, ${event.address}` : event.venue]);
  if (event.organiser) rows.push([L.organiser, event.organiser]);
  if (m.showRunning) rows.push([L.runningTime, m.runningLine.slice(L.runningTime.length + 2)]);
  if (event.endText && m.showRunning) rows.push([L.endsAbout, event.endText]);
  return rows;
}

/** Add the paginated booklet to the model. */
function addPages(m, doc, theme) {
  const capacity = pageCapacity(m.paper);
  const c = costs(m, theme.metrics);
  const { L } = m;

  const make = (withContents) => {
    const blocks = [];
    const add = (b) => {
      blocks.push(b);
      return b;
    };
    if (m.glance.length) add({ k: 'glance', cost: c.glance(m.glance.length), major: true });
    const toc = [];
    if (withContents) add({ k: 'contents', toc, cost: c.contents(1), major: true });
    if (m.welcome) add({ k: 'welcome', cost: c.welcome(m.welcome), major: true });
    const sectionCount = m.entries.filter((e) => e.type === 'section').length;
    let orderStarted = false;
    m.entries.forEach((e) => {
      if (e.type === 'section') {
        const b = add({ k: 'section', e, cost: c.section(e), keep: true, major: true });
        toc.push({ label: e.title, block: b });
        orderStarted = true;
      } else {
        if (!orderStarted) {
          orderStarted = true;
          if (!sectionCount) toc.push({ label: L.order, block: null, first: true });
        }
        const b = add({ k: e.type === 'interval' ? 'interval' : 'entry', e, cost: e.type === 'interval' ? c.interval() : c.entry(e) });
        if (toc.length && toc.at(-1).first && !toc.at(-1).block) toc.at(-1).block = b;
        if (e.type !== 'interval' && e.type !== 'section' && c.entry(e) > capacity) m.warnings.push(`"${e.title}" is longer than one page; shorten its text or note`);
      }
    });
    const peopleLabel = m.kind === 'play' ? L.peoplePlay : m.kind === 'ceremony' ? L.peopleCeremony : L.peopleConcert;
    m.groups.forEach((g, gi) => {
      const head = add({ k: 'ghead', g, cost: c.groupHead(), keep: true, major: gi === 0 });
      if (gi === 0) toc.push({ label: peopleLabel, block: head });
      g.members.forEach((p) => add({ k: 'member', g, p, cost: c.member(p) }));
    });
    if (m.crew.length) {
      const head = add({ k: 'crewhead', cost: c.groupHead(), keep: true, major: true });
      toc.push({ label: L.crew, block: head });
      m.crew.forEach((r) => add({ k: 'crew', r, cost: c.crew() }));
    }
    if (m.thanks) {
      const b = add({ k: 'thanks', cost: c.thanks(m.thanks), major: true });
      toc.push({ label: L.thanks, block: b });
    }
    const contents = blocks.find((b) => b.k === 'contents');
    if (contents) contents.cost = c.contents(toc.length);
    return { blocks, toc, pages: paginate(blocks, capacity) };
  };

  let built = make(false);
  const want = doc.contents === undefined ? 'auto' : doc.contents;
  const sections = m.entries.filter((e) => e.type === 'section').length;
  if (want === true || (want === 'auto' && (sections >= 2 || built.pages.length >= 4))) built = make(true);
  if (built.pages.length === 1 && built.pages[0].length === 0) built.pages = [];

  // Page 1 is the cover and the last page is the back cover; the flow pages sit between.
  const flow = built.pages.length;
  m.pageCount = bookletPageCount(flow + 2);
  m.notesPages = m.pageCount - flow - 2;
  m.flow = built.pages;
  for (const b of built.blocks) b.number = b.page + 2;
  for (const item of built.toc) item.number = item.block ? item.block.number : 0;
  m.toc = built.blocks.some((b) => b.k === 'contents') ? built.toc : [];
  m.sheets = imposition(m.pageCount, { rtl: m.rtl });
  m.capacity = capacity;
  m.pages = [{ type: 'cover' }, ...m.flow.map((blocks) => ({ type: 'flow', blocks })), ...Array.from({ length: m.notesPages }, () => ({ type: 'notes' })), { type: 'back' }];
  m.pages.forEach((p, i) => {
    p.number = i + 1;
  });
}
