// Render a programme document to self-contained HTML files:
//   booklet  imposed sheets for saddle-stitch printing (two pages per landscape side)
//   pages    the same pages in reading order, for review on a screen
//   sheet    one portrait page
//   web      a phone page: one HTML file, no network needed
// All user text goes through esc() or the prose/verse helpers before it reaches a page.

import { esc, proseToHtml, verseToHtml } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildModel } from './model.mjs';
import { qrSvg } from './qr.mjs';
import { PRINT_CSS, WEB_CSS } from './base-css.mjs';
import { parseClock, parseDate } from './timing.mjs';

export const FORMATS = ['booklet', 'pages', 'sheet', 'web'];

// Shrink a page in small steps until nothing inside it overflows. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function over(p){return[].some.call(p.querySelectorAll('.fit'),function(f){return f.scrollHeight>f.clientHeight+1})}
function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(p){var s=1;p.style.setProperty('--scale','1');while(over(p)&&s>0.5){s=Math.round((s-0.02)*100)/100;p.style.setProperty('--scale',String(s))}p.setAttribute('data-scale',String(s));if(over(p))bad++});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok')}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const noScheme = (url) => url.replace(/^https?:\/\//i, '').replace(/\/$/, '');

// ---------- blocks shared by the booklet, the sheet and the web page ----------

function entryHtml(e, m, mode) {
  const { L } = m;
  const note = e.note && mode !== 'sheet' ? `<div class="e-note">${proseToHtml(e.note)}</div>` : '';
  const words = e.text && mode !== 'sheet' ? `<div class="e-text">${verseToHtml(e.text)}</div>` : '';
  const more = mode === 'web' && (note || words) ? `<details class="e-more"><summary>${esc(e.text ? L.words : L.more)}</summary>${note}${words}</details>` : note + words;
  return `<article class="entry t-${e.type}${e.startText ? ' has-time' : ''}" data-type="${e.type}" data-n="${e.num}">
${e.startText ? `<div class="e-time">${esc(e.startText)}</div>` : ''}<div class="e-main">${e.label ? `<p class="e-kind">${esc(e.label)}</p>` : ''}<h3 class="e-title" dir="auto">${esc(e.title)}</h3>${e.subtitle ? `<p class="e-sub" dir="auto">${esc(e.subtitle)}</p>` : ''}${e.by ? `<p class="e-by" dir="auto">${esc(e.by)}</p>` : ''}${e.performers ? `<p class="e-perf" dir="auto">${esc(e.performers)}</p>` : ''}${more}</div>${e.durText ? `<div class="e-dur">${esc(e.durText)}</div>` : ''}
</article>`;
}

function sectionHtml(e) {
  return `<h2 class="sec"><span class="sec-t" dir="auto">${esc(e.title)}</span>${e.subtitle ? `<span class="sec-s" dir="auto">${esc(e.subtitle)}</span>` : ''}</h2>`;
}

function intervalHtml(e) {
  return `<div class="interval"><span class="i-label" dir="auto">${esc(e.title)}</span>${e.durText ? `<span class="i-dur">${esc(e.durText)}</span>` : ''}</div>`;
}

function personHtml(p, { bio = true } = {}) {
  return `<li class="p"><span class="p-name" dir="auto">${esc(p.name)}</span><span class="p-lead" aria-hidden="true"></span>${p.role ? `<span class="p-role" dir="auto">${esc(p.role)}</span>` : ''}${bio && p.bio ? `<p class="p-bio" dir="auto">${esc(p.bio)}</p>` : ''}</li>`;
}

function groupHtml(heading, rows, { cont = false, cls = '', L } = {}) {
  const head = heading ? `<h2 class="blk-h g-head" dir="auto">${esc(heading)}${cont ? `<small>${esc(L.continued)}</small>` : ''}</h2>` : '';
  return `<section class="group${cls ? ` ${cls}` : ''}">${head}<ul class="roll">${rows}</ul></section>`;
}

const crewHtml = (r) => personHtml({ name: r.name, role: r.role, bio: '' });

function glanceHtml(m) {
  const rows = m.glance.map(([k, v]) => `<div class="g-row"><dt>${esc(k)}</dt><dd dir="auto">${esc(v)}</dd></div>`).join('');
  return `<div class="glance"><h2 class="blk-h">${esc(m.L.atAGlance)}</h2><dl>${rows}</dl></div>`;
}

const proseBlock = (cls, title, text) => `<div class="${cls}"><h2 class="blk-h">${esc(title)}</h2><div class="prose">${proseToHtml(text)}</div></div>`;

function contentsHtml(m) {
  const items = m.toc.map((t) => `<li><a href="#page-${t.number}"><span class="c-t" dir="auto">${esc(t.label)}</span><span class="c-lead" aria-hidden="true"></span><span class="c-n">${t.number}</span></a></li>`).join('');
  return `<nav class="contents" aria-label="${esc(m.L.contents)}"><h2 class="blk-h">${esc(m.L.contents)}</h2><ol>${items}</ol></nav>`;
}

/** Blocks on one booklet page to HTML. Consecutive people join into one group. */
function flowHtml(blocks, m) {
  const out = [];
  let open = null; // { heading, rows, cont, cls }
  const close = () => {
    if (open) out.push(groupHtml(open.heading, open.rows.join(''), { cont: open.cont, cls: open.cls, L: m.L }));
    open = null;
  };
  for (const b of blocks) {
    if (b.k === 'ghead') {
      close();
      open = { key: b.g.id, heading: b.g.heading, rows: [], cont: false, cls: '' };
    } else if (b.k === 'member') {
      if (!open || open.key !== b.g.id) {
        close();
        open = { key: b.g.id, heading: b.g.heading || m.L.peopleConcert, rows: [], cont: true, cls: '' };
      }
      open.rows.push(personHtml(b.p));
    } else if (b.k === 'crewhead') {
      close();
      open = { key: 'crew', heading: m.L.crew, rows: [], cont: false, cls: 'group-crew' };
    } else if (b.k === 'crew') {
      if (!open || open.key !== 'crew') {
        close();
        open = { key: 'crew', heading: m.L.crew, rows: [], cont: true, cls: 'group-crew' };
      }
      open.rows.push(crewHtml(b.r));
    } else {
      close();
      if (b.k === 'glance') out.push(glanceHtml(m));
      else if (b.k === 'welcome') out.push(proseBlock('welcome', m.L.welcome, m.welcome));
      else if (b.k === 'contents') out.push(contentsHtml(m));
      else if (b.k === 'section') out.push(sectionHtml(b.e));
      else if (b.k === 'interval') out.push(intervalHtml(b.e));
      else if (b.k === 'entry') out.push(entryHtml(b.e, m, 'print'));
      else if (b.k === 'thanks') out.push(proseBlock('thanks', m.L.thanks, m.thanks));
    }
  }
  close();
  return out.join('\n');
}

function coverInner(m, cls = 'cover') {
  const { event } = m;
  const when = [event.dateText, event.timeText].filter(Boolean).join(' · ');
  return `<div class="${cls}">
<p class="c-kind" dir="auto">${esc(m.kindLabel)}</p>
<h1 class="c-title" dir="auto">${esc(event.title)}</h1>
${event.subtitle ? `<p class="c-sub" dir="auto">${esc(event.subtitle)}</p>` : ''}
<div class="c-meta">${when ? `<p class="c-date" dir="auto">${esc(when)}</p>` : ''}${event.venue ? `<p class="c-venue" dir="auto">${esc(event.venue)}</p>` : ''}</div>
${event.organiser ? `<p class="c-org" dir="auto">${esc(event.organiser)}</p>` : ''}
</div>`;
}

function qrHtml(m, theme) {
  if (!m.event.webUrl) return '';
  const { dark = '#111', light = '#fff' } = theme.qr || {};
  return `<div class="b-qr"><div class="qr">${qrSvg(m.event.webUrl, { dark, light, quiet: 2, title: m.L.scanToRead })}</div><p class="b-qr-cap" dir="auto">${esc(m.L.scanToRead)}</p><p class="b-url">${esc(noScheme(m.event.webUrl))}</p></div>`;
}

function backInner(m, theme) {
  const sponsors = m.sponsors.length ? `<div class="b-sponsors"><h2 class="blk-h">${esc(m.L.supporters)}</h2><ul>${m.sponsors.map((s) => `<li dir="auto">${esc(s)}</li>`).join('')}</ul></div>` : '';
  const foot = [m.event.organiser, m.event.venue && (m.event.address ? `${m.event.venue}, ${m.event.address}` : m.event.venue)].filter(Boolean);
  return `<div class="back fit">${sponsors}${qrHtml(m, theme)}<div class="b-foot">${foot.map((f) => `<p dir="auto">${esc(f)}</p>`).join('')}</div></div>`;
}

// ---------- booklet ----------

function pageHtml(p, m, theme) {
  const side = (p.number % 2 === 1) === !m.rtl ? 'right' : 'left';
  const attrs = `id="page-${p.number}" data-page="${p.number}" data-side="${side}"`;
  const art = (which) => (theme.art ? `<div class="art" aria-hidden="true">${theme.art(which, m)}</div>` : '');
  if (p.type === 'cover') return `<section class="page page-cover" ${attrs}>${art('cover')}${coverInner(m).replace('class="cover"', 'class="cover fit"')}</section>`;
  if (p.type === 'back') return `<section class="page page-back" ${attrs}>${art('back')}${backInner(m, theme)}</section>`;
  const folio = `<div class="folio">${p.number}</div>`;
  const head = `<header class="runhead" dir="auto">${esc(m.event.title)}</header>`;
  if (p.type === 'notes') {
    return `<section class="page page-notes" ${attrs}>${art('notes')}<div class="p-inner">${head}<div class="p-main"><h2 class="blk-h">${esc(m.L.notes)}</h2><div class="lines"></div></div></div>${folio}</section>`;
  }
  return `<section class="page page-flow" ${attrs}>${art('flow')}<div class="p-inner">${head}<div class="p-main fit">${flowHtml(p.blocks, m)}</div></div>${folio}</section>`;
}

function docOpen(theme, paper, extra = '') {
  const p = PAPERS[paper];
  const k = (p.pageW / 148.5).toFixed(4);
  return `<div class="doc theme-${theme.id}" style="--pw:${p.pageW}mm;--ph:${p.pageH}mm;--sw:${p.sheetW}mm;--k:${k}${extra}">`;
}

function shell({ m, themes, paperId, css, body, webfonts, atPage, attrs = '', script = FIT_SCRIPT, bodyClass = '' }) {
  return `<!doctype html>
<html lang="${esc(m.lang)}" dir="${m.dir}" data-fit="pending"${attrs}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(m.event.title)} · ${esc(m.kindLabel)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
${atPage ? `@page{size:${atPage};margin:0}` : ''}
${css}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body${bodyClass ? ` class="${bodyClass}"` : ''}>
${body}
${script ? `<script>${script}</script>` : ''}
</body>
</html>
`;
}

const guide = (m, paper, imposed) => {
  const p = PAPERS[paper];
  return imposed
    ? `<p class="guide"><b>Print this file double-sided on ${p.label}, flipping on the short edge, then fold the stack in half and staple the fold.</b> The pages are already in sheet order: ${m.pageCount} pages on ${m.sheets.length} sheet${m.sheets.length === 1 ? '' : 's'}, folded to ${p.pageLabel}. Set margins to None and turn background graphics on.</p>`
    : `<p class="guide"><b>Pages in reading order, for review on a screen.</b> To print a booklet, use the booklet file: it sets the sheets in the right order.</p>`;
};

/** The booklet. `imposed: true` sets two pages per landscape sheet side; false gives single pages in reading order. */
export function renderBooklet(doc, { theme, paper, webfonts = true, imposed = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const paperId = paper || doc.paper || DEFAULT_PAPER;
  const p = pickPaper(paperId);
  const m = buildModel(doc, { theme: t, paper: paperId });
  const byNumber = new Map(m.pages.map((pg) => [pg.number, pageHtml(pg, m, t)]));
  let body;
  if (imposed) {
    const sides = m.sheets.flatMap((s) => [
      { label: `Sheet ${s.sheet} of ${m.sheets.length} · front`, pair: s.front },
      { label: `Sheet ${s.sheet} of ${m.sheets.length} · back`, pair: s.back },
    ]);
    body = `<main class="stage">${guide(m, paperId, true)}\n${sides
      .map((s) => `<div class="spread-wrap"><p>${esc(s.label)}</p><div class="spread" dir="ltr" data-pages="${s.pair.join(',')}">${s.pair.map((n) => byNumber.get(n)).join('')}</div></div>`)
      .join('\n')}</main>`;
  } else {
    body = `<main class="stage reading">${guide(m, paperId, false)}\n${m.pages.map((pg) => byNumber.get(pg.number)).join('\n')}</main>`;
  }
  const open = docOpen(t, paperId);
  return shell({
    m,
    themes: [t],
    paperId,
    css: PRINT_CSS,
    body: `${open}${body}</div>`,
    webfonts,
    atPage: imposed ? `${p.sheetW}mm ${p.sheetH}mm` : `${p.pageW}mm ${p.pageH}mm`,
    attrs: ` data-pages="${m.pageCount}" data-sheets="${m.sheets.length}" data-format="${imposed ? 'booklet' : 'pages'}"`,
  });
}

// ---------- single sheet ----------

export function renderSheet(doc, { theme, paper, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const paperId = paper || doc.paper || DEFAULT_PAPER;
  const p = pickPaper(paperId);
  const m = buildModel(doc, { paper: paperId });
  const k = (p.portraitW / 210).toFixed(4);
  const order = m.entries
    .map((e) => (e.type === 'section' ? sectionHtml(e) : e.type === 'interval' ? intervalHtml(e) : entryHtml(e, m, 'sheet')))
    .join('\n');
  const people = m.groups.map((g) => groupHtml(g.heading, g.members.map((x) => personHtml(x, { bio: false })).join(''), { L: m.L })).join('\n');
  const crew = m.crew.length ? groupHtml(m.L.crew, m.crew.map(crewHtml).join(''), { cls: 'group-crew', L: m.L }) : '';
  const thanks = m.thanks ? proseBlock('thanks', m.L.thanks, m.thanks) : '';
  const sponsors = m.sponsors.length ? `<div class="b-sponsors"><h2 class="blk-h">${esc(m.L.supporters)}</h2><ul>${m.sponsors.map((s) => `<li dir="auto">${esc(s)}</li>`).join('')}</ul></div>` : '';
  const art = t.art ? `<div class="art" aria-hidden="true">${t.art('sheet', m)}</div>` : '';
  const page = `<section class="page page-sheet" id="sheet" data-side="right">${art}<div class="s-inner">
<header class="s-head">${coverInner(m, 'cover-sheet')}</header>
<div class="s-cols fit"><div class="s-order"><h2 class="blk-h">${esc(m.L.order)}</h2>${order}</div><aside class="s-side">${people}${crew}${thanks}${sponsors}</aside></div>
<footer class="s-foot">${m.runningLine ? `<p class="s-run" dir="auto">${esc(m.runningLine)}${m.event.endText ? ` · ${esc(m.L.endsAbout)} ${esc(m.event.endText)}` : ''}</p>` : ''}${qrHtml(m, t)}</footer>
</div></section>`;
  return shell({
    m,
    themes: [t],
    paperId,
    css: PRINT_CSS,
    body: `<div class="doc theme-${t.id}" style="--pw:${p.portraitW}mm;--ph:${p.portraitH}mm;--sw:${p.portraitW}mm;--k:${k}"><main class="stage single">${page}</main></div>`,
    webfonts,
    atPage: `${p.portraitW}mm ${p.portraitH}mm`,
    attrs: ' data-pages="1" data-format="sheet"',
  });
}

// ---------- phone page ----------

/** A calendar file as a data link, or '' when the event has no date. */
export function calendarHref(m, doc) {
  const date = parseDate(m.event.date);
  if (!date) return '';
  const start = parseClock(m.event.time);
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;
  const clock = (d) => `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00`;
  const q = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//program-md//EN', 'BEGIN:VEVENT', `UID:${m.event.date}-${m.event.time || 'day'}@program-md.invalid`, 'DTSTAMP:20260101T000000Z'];
  if (start === null) {
    lines.push(`DTSTART;VALUE=DATE:${stamp(date)}`);
  } else {
    const from = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 0, start));
    const to = new Date(from.getTime() + Math.max(m.timing.total, 1) * 60000);
    const zone = m.event.timezone ? `;TZID=${m.event.timezone}` : '';
    lines.push(`DTSTART${zone}:${stamp(from)}T${clock(from)}`);
    if (m.timing.total > 0) lines.push(`DTEND${zone}:${stamp(to)}T${clock(to)}`);
  }
  lines.push(`SUMMARY:${q(m.event.title)}`);
  if (m.event.venue) lines.push(`LOCATION:${q(m.event.address ? `${m.event.venue}, ${m.event.address}` : m.event.venue)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  void doc;
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(lines.join('\r\n') + '\r\n')}`;
}

export function renderWeb(doc, { theme, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const m = buildModel(doc, {});
  const { L, event } = m;
  const when = [event.dateText, event.timeText].filter(Boolean).join(' · ');
  const nav = [];
  const secs = [];
  const sec = (id, label, html) => {
    nav.push([id, label]);
    secs.push(`<section class="w-sec" id="${id}" aria-labelledby="${id}-h"><div class="w-wrap">${html.replace('class="blk-h"', `class="blk-h" id="${id}-h"`)}</div></section>`);
  };
  if (m.glance.length) sec('glance', L.atAGlance, glanceHtml(m));
  if (m.welcome) sec('welcome', L.welcome, proseBlock('welcome', L.welcome, m.welcome));
  const order = m.entries.map((e) => (e.type === 'section' ? sectionHtml(e) : e.type === 'interval' ? intervalHtml(e) : entryHtml(e, m, 'web'))).join('\n');
  sec('order', L.order, `<h2 class="blk-h">${esc(L.order)}</h2><div class="w-order">${order}</div>`);
  m.groups.forEach((g, i) => sec(`people${i ? i + 1 : ''}`, g.heading || L.peopleConcert, groupHtml(g.heading, g.members.map((x) => personHtml(x)).join(''), { L })));
  if (m.crew.length) sec('crew', L.crew, groupHtml(L.crew, m.crew.map(crewHtml).join(''), { cls: 'group-crew', L }));
  if (m.thanks) sec('thanks', L.thanks, proseBlock('thanks', L.thanks, m.thanks));
  if (m.sponsors.length) sec('supporters', L.supporters, `<div class="w-sponsors"><h2 class="blk-h">${esc(L.supporters)}</h2><ul>${m.sponsors.map((s) => `<li dir="auto">${esc(s)}</li>`).join('')}</ul></div>`);
  const cal = calendarHref(m, doc);
  const body = `<div class="doc theme-${t.id} web">
<a class="skip" href="#main">Skip to the programme</a>
<header class="w-hero"><div class="art" aria-hidden="true">${t.art ? t.art('web', m) : ''}</div><div class="w-wrap"><div class="web-cover">
<p class="c-kind" dir="auto">${esc(m.kindLabel)}</p>
<h1 class="c-title" dir="auto">${esc(event.title)}</h1>
${event.subtitle ? `<p class="c-sub" dir="auto">${esc(event.subtitle)}</p>` : ''}
<div class="c-meta">${when ? `<p class="c-date" dir="auto">${esc(when)}</p>` : ''}${event.venue ? `<p class="c-venue" dir="auto">${esc(event.venue)}</p>` : ''}</div>
${m.runningLine ? `<p class="c-run" dir="auto">${esc(m.runningLine)}</p>` : ''}
</div></div></header>
<nav class="w-nav" aria-label="${esc(L.jump)}"><ul>${nav.map(([id, label]) => `<li><a href="#${id}">${esc(label)}</a></li>`).join('')}</ul></nav>
<main id="main">
${secs.join('\n')}
</main>
<footer class="w-foot"><div class="w-wrap">${cal ? `<a class="cal" href="${esc(cal)}" download="programme.ics">${esc(L.addToCalendar)}</a>` : ''}${event.organiser ? `<p dir="auto">${esc(event.organiser)}</p>` : ''}${event.venue ? `<p dir="auto">${esc(event.address ? `${event.venue}, ${event.address}` : event.venue)}</p>` : ''}</div></footer>
</div>`;
  const themeColor = t.themeColor || '#ffffff';
  return shell({
    m,
    themes: [t],
    paperId: DEFAULT_PAPER,
    css: WEB_CSS,
    body,
    webfonts,
    atPage: '',
    attrs: ' data-format="web"',
    script: '',
  }).replace('<title>', `<meta name="theme-color" content="${esc(themeColor)}">\n<title>`).replace('data-fit="pending"', 'data-fit="ok"');
}

// ---------- previews and the full set ----------

/** Render a cover and the first page in several themes side by side, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const paperId = paper || doc.paper || DEFAULT_PAPER;
  pickPaper(paperId);
  let first;
  const figures = list
    .map((t) => {
      const m = buildModel(doc, { theme: t, paper: paperId });
      first = first || m;
      const pages = m.pages.filter((pg) => pg.type === 'cover' || pg.number === 2 || pg.type === 'back').slice(0, 2);
      const pair = (m.pages[1] ? [m.pages[0], m.pages[1]] : pages).map((pg) => pageHtml(pg, m, t)).join('');
      return `<figure class="preview">${docOpen(t, paperId)}<div class="preview-pair" dir="ltr">${pair}</div></div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`;
    })
    .join('\n');
  return shell({
    m: first,
    themes: list,
    paperId,
    css: PRINT_CSS,
    body: `<main class="stage reading">${figures}</main>`,
    webfonts,
    atPage: '',
    attrs: ' data-format="preview"',
  });
}

/** All four outputs for one theme and paper. */
export function renderAll(doc, opts = {}) {
  return {
    booklet: renderBooklet(doc, { ...opts, imposed: true }),
    pages: renderBooklet(doc, { ...opts, imposed: false }),
    sheet: renderSheet(doc, opts),
    web: renderWeb(doc, opts),
  };
}

export function renderFormat(doc, format, opts = {}) {
  if (format === 'booklet') return renderBooklet(doc, { ...opts, imposed: true });
  if (format === 'pages') return renderBooklet(doc, { ...opts, imposed: false });
  if (format === 'sheet') return renderSheet(doc, opts);
  if (format === 'web') return renderWeb(doc, opts);
  throw new Error(`unknown format "${format}"; use one of: ${FORMATS.join(', ')}, all`);
}
