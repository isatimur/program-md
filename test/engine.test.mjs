// Engine tests: validation, running time, booklet imposition, pagination, QR code, rendering, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, KINDS, ITEM_TYPES, TIMES, TOP_FIELDS, EVENT_FIELDS, ITEM_FIELDS } from '../skills/program-md/scripts/lib/validate.mjs';
import { renderBooklet, renderSheet, renderWeb, renderPreview, renderAll, calendarHref } from '../skills/program-md/scripts/lib/render.mjs';
import { buildModel, paginate, pageCapacity } from '../skills/program-md/scripts/lib/model.mjs';
import { computeTiming, formatDuration, formatClock, parseClock, parseDate, runningTimeLine } from '../skills/program-md/scripts/lib/timing.mjs';
import { imposition, bookletPageCount } from '../skills/program-md/scripts/lib/impose.mjs';
import { qrMatrix, qrSvg, reedSolomon } from '../skills/program-md/scripts/lib/qr.mjs';
import { labelsFor } from '../skills/program-md/scripts/lib/labels.mjs';
import { proseToHtml, verseToHtml, textDir, langDir, esc, textWidth, safeUrl } from '../skills/program-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/program-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/program-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const base = { event: { title: 'Spring Concert' }, items: [{ title: 'Overture', minutes: 5 }] };

test('there are at least five examples, and every example is valid and fictional', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  const langs = new Set(examples.map((f) => load(f).lang));
  assert.ok([...langs].some((l) => l.startsWith('pt')), 'one example is Portuguese');
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base).errors, []);
  assert.match(validate({ items: base.items }).errors.join(), /"event" is required/);
  assert.match(validate({ event: base.event }).errors.join(), /"items" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, kind: 'party' }).errors.join(), /"kind" is "party"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, times: 'always' }).errors.join(), /"times"/);
  assert.match(validate({ ...base, event: { title: 'x'.repeat(121) } }).errors.join(), /121 characters; the limit is 120/);
  assert.match(validate({ ...base, event: { title: 'T', date: '2027-02-30' } }).errors.join(), /real day/);
  assert.match(validate({ ...base, event: { title: 'T', time: '25:00' } }).errors.join(), /24-hour/);
  assert.match(validate({ ...base, event: { title: 'T', timezone: 'Mars/Base' } }).errors.join(), /IANA/);
  assert.match(validate({ ...base, event: { title: 'T', webUrl: 'javascript:alert(1)' } }).errors.join(), /http/);
  assert.match(validate({ ...base, items: [] }).errors.join(), /empty/);
  assert.match(validate({ ...base, items: [{ type: 'interval' }] }).errors.join(), /minutes.*required for an interval/);
  assert.match(validate({ ...base, items: [{ title: 'A', minutes: -1 }] }).errors.join(), /whole number/);
  assert.match(validate({ ...base, items: [{ type: 'weird', title: 'A' }] }).errors.join(), /items\[0\]\.type/);
  assert.match(validate({ ...base, people: [{ members: [{ role: 'x' }] }] }).errors.join(), /name/);
  assert.match(validate({ ...base, crew: [{ role: 'x' }] }).errors.join(), /crew\[0\]\.name/);
  assert.match(validate({ ...base, labels: { nope: 'x' } }).errors.join(), /unknown label/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.equal(validate({ ...base, items: [{ title: 'No length' }] }).warnings.length >= 1, true);
  assert.equal(validate({ ...base, kind: 'ceremony', items: [{ title: 'No length' }] }).warnings.some((w) => /minutes/.test(w)), false);
});

test('limits count characters, not UTF-16 units', () => {
  const emoji = '🎻'.repeat(LIMITS.event.subtitle);
  assert.deepEqual(validate({ ...base, event: { title: 'T', subtitle: emoji } }).errors, []);
  assert.equal(validate({ ...base, event: { title: 'T', subtitle: emoji + '🎻' } }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/program-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/program-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/program-md.schema.json to skills/program-md/schema.json');
  const s = JSON.parse(a);
  assert.deepEqual(s.properties.theme.enum, THEME_IDS);
  assert.deepEqual(s.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(s.properties.kind.enum, KINDS);
  assert.deepEqual(s.properties.times.enum, TIMES);
  assert.deepEqual(s.required, REQUIRED);
  assert.deepEqual(Object.keys(s.properties).sort(), [...TOP_FIELDS].sort());
  assert.deepEqual(Object.keys(s.properties.event.properties).sort(), [...EVENT_FIELDS].sort());
  assert.deepEqual(Object.keys(s.properties.items.items.properties).sort(), [...ITEM_FIELDS].sort());
  assert.deepEqual(s.properties.items.items.properties.type.enum, ITEM_TYPES);
  for (const [k, max] of Object.entries(LIMITS.event)) assert.equal(s.properties.event.properties[k].maxLength, max, `event.${k}`);
  for (const k of ['title', 'subtitle', 'by', 'text', 'note']) assert.equal(s.properties.items.items.properties[k].maxLength, LIMITS.item[k], `item.${k}`);
  assert.equal(s.properties.items.items.properties.minutes.maximum, LIMITS.item.minutes);
  assert.equal(s.properties.welcome.maxLength, LIMITS.top.welcome);
  assert.equal(s.properties.acknowledgements.maxLength, LIMITS.top.acknowledgements);
  assert.equal(s.properties.sponsors.maxItems, LIMITS.counts.sponsors);
  assert.equal(s.properties.items.maxItems, LIMITS.counts.items);
});

// ---------- running time ----------

test('timing: total with an interval, clock times, and the sentence', () => {
  const items = [{ type: 'section', title: 'Part One' }, { title: 'A', minutes: 10 }, { title: 'B', minutes: 25 }, { type: 'interval', minutes: 20 }, { title: 'C', minutes: 30 }];
  const t = computeTiming(items, parseClock('19:30'));
  assert.equal(t.total, 85);
  assert.equal(t.performance, 65);
  assert.equal(t.intervalMinutes, 20);
  assert.equal(t.intervals, 1);
  assert.equal(t.exact, true);
  assert.equal(t.finishMin, 19 * 60 + 30 + 85);
  assert.deepEqual(t.slots.map((s) => s && [s.start, s.end]), [null, [1170, 1180], [1180, 1205], [1205, 1225], [1225, 1255]]);
  const L = labelsFor('en');
  assert.equal(runningTimeLine(t, L), 'Running time: 1 h 25 min, including one 20 min interval');
  assert.equal(runningTimeLine(computeTiming([{ title: 'A', minutes: 40 }]), L), 'Running time: 40 min, no interval');
});

test('timing: two intervals, a missing length, a show that passes midnight', () => {
  const two = computeTiming([{ title: 'A', minutes: 30 }, { type: 'interval', minutes: 15 }, { title: 'B', minutes: 30 }, { type: 'interval', minutes: 10 }, { title: 'C', minutes: 20 }]);
  assert.equal(two.total, 105);
  assert.equal(two.intervals, 2);
  assert.match(runningTimeLine(two, labelsFor('en')), /including 2 intervals \(25 min in all\)/);
  const unknown = computeTiming([{ title: 'A', minutes: 30 }, { title: 'B' }]);
  assert.equal(unknown.exact, false);
  assert.equal(unknown.unknown, 1);
  assert.match(runningTimeLine(unknown, labelsFor('en')), /^Running time: about 30 min/);
  const late = computeTiming([{ title: 'Set', minutes: 90 }], parseClock('23:00'));
  assert.equal(formatClock(late.finishMin, 'en'), '00:30');
});

test('timing: durations, clocks and dates follow the language', () => {
  assert.equal(formatDuration(125, labelsFor('en')), '2 h 05 min');
  assert.equal(formatDuration(120, labelsFor('en')), '2 h');
  assert.equal(formatDuration(45, labelsFor('de')), '45 Min.');
  assert.equal(formatClock(19 * 60 + 30, 'en'), '19:30');
  assert.match(formatClock(19 * 60 + 30, 'en-US'), /7:30\s?PM/);
  assert.equal(parseClock('7:05'), 425);
  assert.equal(parseClock('24:00'), null);
  assert.equal(parseDate('2027-02-29'), null);
  assert.ok(parseDate('2028-02-29'));
  assert.match(labelsFor('pt-PT').runningTime, /Duração/);
  assert.equal(labelsFor('en', { interval: 'Pause', type: { hymn: 'Song of praise' } }).type.hymn, 'Song of praise');
  assert.equal(labelsFor('en-US').kindConcert, 'Program');
  assert.equal(labelsFor('xx').interval, 'Interval');
});

// ---------- imposition ----------

test('imposition: the classic orders', () => {
  assert.deepEqual(imposition(4), [{ sheet: 1, front: [4, 1], back: [2, 3] }]);
  assert.deepEqual(imposition(8), [
    { sheet: 1, front: [8, 1], back: [2, 7] },
    { sheet: 2, front: [6, 3], back: [4, 5] },
  ]);
  assert.deepEqual(imposition(12).map((s) => [s.front, s.back]), [[[12, 1], [2, 11]], [[10, 3], [4, 9]], [[8, 5], [6, 7]]]);
});

test('imposition: every page once, pairs add to N+1, and the back of an odd page is the next page', () => {
  for (const n of [4, 8, 12, 16, 20, 24, 32, 64]) {
    for (const rtl of [false, true]) {
      const sheets = imposition(n, { rtl });
      const seen = sheets.flatMap((s) => [...s.front, ...s.back]).sort((a, b) => a - b);
      assert.deepEqual(seen, Array.from({ length: n }, (_, i) => i + 1), `${n} pages, rtl=${rtl}`);
      for (const s of sheets) {
        for (const side of [s.front, s.back]) assert.equal(side[0] + side[1], n + 1);
        // Flipping on the short edge puts the back's left half behind the front's right half.
        const frontRight = rtl ? s.front[0] : s.front[1];
        const backLeft = rtl ? s.back[1] : s.back[0];
        assert.equal(backLeft, frontRight + 1, `page ${frontRight} sits in front of page ${backLeft}`);
        assert.equal(frontRight % 2, 1);
        const frontLeft = rtl ? s.front[1] : s.front[0];
        const backRight = rtl ? s.back[0] : s.back[1];
        assert.equal(backRight, frontLeft - 1);
      }
      // The outer sheet carries the cover and the back cover.
      assert.deepEqual([...sheets[0].front].sort((a, b) => a - b), [1, n]);
    }
  }
});

test('imposition: the page count is padded to a multiple of 4; other counts throw', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 8, 9, 13].map(bookletPageCount), [4, 4, 4, 4, 8, 8, 12, 16]);
  for (const n of [0, 3, 6, 10, 4.5]) assert.throws(() => imposition(n), /multiple of 4/);
});

test('pagination: every example, theme and paper gives a multiple of 4, a cover first and a back cover last', () => {
  for (const f of examples) {
    const doc = load(f);
    for (const t of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const m = buildModel(doc, { theme: THEMES[t], paper });
        const label = `${f}/${t}/${paper}`;
        assert.equal(m.pageCount % 4, 0, label);
        assert.equal(m.pages.length, m.pageCount, label);
        assert.equal(m.pages[0].type, 'cover');
        assert.equal(m.pages.at(-1).type, 'back');
        assert.equal(m.notesPages, m.pages.filter((p) => p.type === 'notes').length);
        assert.deepEqual(m.pages.map((p) => p.number), Array.from({ length: m.pageCount }, (_, i) => i + 1));
        // Notes pages pad the end, just before the back cover.
        const types = m.pages.map((p) => p.type).join(',');
        assert.match(types, /^cover(,flow)+(,notes)*,back$/, label);
      }
    }
  }
});

test('pagination: blocks fill pages in order, headings stay with the next block, no page overfills', () => {
  const blocks = [
    { k: 'a', cost: 10 },
    { k: 'h', cost: 3, keep: true },
    { k: 'b', cost: 20 },
    { k: 'c', cost: 5 },
  ];
  const pages = paginate(blocks, 30);
  assert.deepEqual(pages.map((p) => p.map((b) => b.k).join('')), ['a', 'hbc']);
  for (const p of pages) assert.ok(p.reduce((s, b) => s + b.cost, 0) <= 30);
  assert.ok(pageCapacity('letter') > pageCapacity('a4'), 'a half-letter page is taller for its width');
});

test('the contents list appears with two or more sections, and lists real page numbers', () => {
  const m = buildModel(load('orchestra-concert.json'), { theme: THEMES.concert });
  assert.ok(m.toc.length >= 4);
  for (const item of m.toc) {
    assert.ok(item.number >= 2 && item.number < m.pageCount, item.label);
    assert.ok(m.pages[item.number - 1].blocks.includes(item.block), `${item.label} is on page ${item.number}`);
  }
  const small = buildModel(load('seed-swap.json'), { theme: THEMES.recital });
  assert.equal(small.toc.length, 0);
  const forced = buildModel({ ...load('seed-swap.json'), contents: true }, { theme: THEMES.recital });
  assert.ok(forced.toc.length > 0);
});

// ---------- QR ----------

test('qr: Reed-Solomon matches the published 1-M example', () => {
  const ec = reedSolomon([32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17], 10);
  assert.deepEqual(ec, [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
});

test('qr: sizes follow the version, finder patterns are in place, output is stable', () => {
  const a = qrMatrix('https://example.com/p/spring');
  assert.equal(a.size, 17 + 4 * a.version);
  for (const [x, y] of [[0, 0], [a.size - 7, 0], [0, a.size - 7]]) {
    for (let i = 0; i < 7; i++) {
      assert.equal(a.modules[y][x + i], true);
      assert.equal(a.modules[y + 6][x + i], true);
      assert.equal(a.modules[y + i][x], true);
      assert.equal(a.modules[y + i][x + 6], true);
    }
    assert.equal(a.modules[y + 1][x + 1], false);
    assert.equal(a.modules[y + 3][x + 3], true);
  }
  assert.equal(qrSvg('https://example.com/p/spring'), qrSvg('https://example.com/p/spring'));
  assert.ok(qrMatrix('x'.repeat(213)).version === 10);
  assert.throws(() => qrMatrix('x'.repeat(214)), /too long/);
  assert.match(qrSvg('hi', { title: '<b>"x"</b>' }), /<title>&#60;b&#62;&#34;x&#34;&#60;\/b&#62;<\/title>/);
});

// ---------- rendering ----------

test('booklet: sheets hold the imposed pairs, one page element per page, the right @page size', () => {
  for (const paper of PAPER_IDS) {
    const doc = load('orchestra-concert.json');
    const html = renderBooklet(doc, { theme: 'concert', paper });
    const p = PAPERS[paper];
    assert.match(html, new RegExp(`@page\\{size:${p.sheetW}mm ${p.sheetH}mm;margin:0\\}`));
    const m = buildModel(doc, { theme: THEMES.concert, paper });
    assert.equal((html.match(/<section class="page /g) || []).length, m.pageCount);
    assert.match(html, new RegExp(`data-pages="${m.pageCount}" data-sheets="${m.sheets.length}"`));
    const spreads = [...html.matchAll(/<div class="spread" dir="ltr" data-pages="([\d,]+)">/g)].map((x) => x[1]);
    assert.deepEqual(spreads, m.sheets.flatMap((s) => [s.front.join(','), s.back.join(',')]));
    // Inside each spread the pages appear in the same order as data-pages.
    for (const [, pair, inner] of html.matchAll(/data-pages="([\d,]+)">((?:<section[\s\S]*?<\/section>){2})<\/div>/g)) {
      assert.deepEqual([...inner.matchAll(/data-page="(\d+)"/g)].map((x) => x[1]).join(','), pair);
    }
  }
});

test('booklet: right-to-left documents bind on the right', () => {
  const doc = { ...base, lang: 'ar', event: { title: 'حفل الربيع' }, items: [{ title: 'افتتاحية', minutes: 5 }] };
  const m = buildModel(doc, { theme: THEMES.concert });
  assert.equal(m.rtl, true);
  assert.deepEqual(m.sheets[0].front, [1, m.pageCount]);
  const html = renderBooklet(doc, { theme: 'concert' });
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /data-pages="1,4"/);
  assert.match(html, /<h1 class="c-title" dir="auto">حفل الربيع<\/h1>/);
  assert.match(html, /data-page="1" data-side="left"/);
});

test('pages, sheet and web: formats, titles, theme classes and offline-safe markup', () => {
  const doc = load('school-play.json');
  const all = renderAll(doc, { theme: 'playbill' });
  assert.match(all.pages, /data-format="pages"/);
  assert.match(all.pages, /@page\{size:148.5mm 210mm/);
  assert.match(all.sheet, /@page\{size:210mm 297mm/);
  assert.equal((all.sheet.match(/<section class="page page-sheet"/g) || []).length, 1);
  assert.match(all.web, /data-format="web"/);
  assert.doesNotMatch(all.web, /<script/);
  assert.match(all.web, /name="viewport"/);
  assert.match(all.web, /theme-playbill/);
  assert.match(all.web, /<title>The Clockmaker's Garden · Programme<\/title>|<title>The Clockmaker&#39;s Garden · Programme<\/title>/);
  assert.doesNotMatch(renderWeb(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderWeb(doc), /fonts\.googleapis/);
  assert.match(renderSheet(load('wedding-order-of-service.json'), { paper: 'letter' }), /@page\{size:215.9mm 279.4mm/);
});

test('the QR code sits on the back cover and the sheet only when a web address is set', () => {
  const doc = load('orchestra-concert.json');
  assert.match(renderBooklet(doc, { theme: 'concert' }), /class="b-qr"/);
  assert.match(renderSheet(doc, { theme: 'concert' }), /class="b-qr"/);
  const noUrl = { ...doc, event: { ...doc.event, webUrl: undefined } };
  assert.doesNotMatch(renderBooklet(noUrl, { theme: 'concert' }), /class="b-qr"/);
});

test('web: an add-to-calendar file with the right start, end and zone', () => {
  const m = buildModel(load('orchestra-concert.json'), {});
  const href = calendarHref(m, {});
  assert.match(href, /^data:text\/calendar;charset=utf-8,/);
  const ics = decodeURIComponent(href.split(',')[1]);
  assert.match(ics, /DTSTART;TZID=Europe\/London:20270312T193000/);
  assert.match(ics, /DTEND;TZID=Europe\/London:20270312T211200/);
  assert.match(ics, /SUMMARY:Spring Concert/);
  assert.match(ics, /LOCATION:St Brannock's Hall\\, Marlow Quay/);
  assert.equal(calendarHref(buildModel(base, {}), {}), '');
});

test('preview: a cover and the first page for each theme, with labels', () => {
  const html = renderPreview(load('school-play.json'), { themes: ['playbill', 'jazz', 'memorial'] });
  assert.equal((html.match(/<figure class="preview">/g) || []).length, 3);
  for (const id of ['playbill', 'jazz', 'memorial']) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(base, { themes: ['jazz'] }).match(/<figure/g) || []).length, 1);
  assert.throws(() => renderPreview(base, { themes: ['neon'] }), /unknown theme/);
});

test('render: options override the document; unknown theme or paper throws', () => {
  assert.match(renderSheet({ ...base, theme: 'jazz' }), /theme-jazz/);
  assert.match(renderSheet({ ...base, theme: 'jazz' }, { theme: 'concert' }), /theme-concert/);
  assert.throws(() => renderBooklet(base, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderBooklet(base, { paper: 'a3' }), /unknown paper/);
});

test('text helpers: prose, verse, direction, width, urls', () => {
  assert.equal(proseToHtml('One\nline.\n\nTwo.'), '<p dir="auto">One line.</p><p dir="auto">Two.</p>');
  assert.equal(verseToHtml('a\nb\n\nc'), '<p class="stanza" dir="auto">a<br>b</p><p class="stanza" dir="auto">c</p>');
  assert.equal(verseToHtml(''), '');
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-PT'), 'ltr');
  assert.equal(textWidth('abc'), 3);
  assert.equal(textWidth('種の'), 4);
  assert.equal(safeUrl('https://example.com/a'), 'https://example.com/a');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl('https://example.com/"><script>'), '');
});

test('right-to-left and non-Latin names, titles and words render and keep their direction', () => {
  const doc = {
    event: { title: '東京のコンサート', organiser: 'Оркестр «Весна»' },
    items: [{ title: 'שלום', by: 'Dvořák', performers: ['Zoë Østergaard', 'José Núñez'], minutes: 3, text: 'مرحبا\nبالعالم' }],
    people: [{ members: [{ name: '李明', role: 'ヴァイオリン' }] }],
  };
  assert.deepEqual(validate(doc).errors, []);
  const html = renderBooklet(doc, { theme: 'memorial' });
  for (const s of ['東京のコンサート', 'Оркестр «Весна»', 'שלום', 'Zoë Østergaard · José Núñez', '李明', 'ヴァイオリン', 'مرحبا<br>بالعالم']) assert.ok(html.includes(s), s);
  assert.match(html, /<h3 class="e-title" dir="auto">שלום<\/h3>/);
});

test('every theme has an id, label, mood, fonts, metrics and CSS scoped to its own class', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 2, `${id} has its own type pairing`);
    for (const k of ['cpl', 'density', 'gap', 'cols']) assert.equal(typeof t.metrics[k], 'number', `${id}.metrics.${k}`);
    const css = t.css.replace(/@[a-z-]+[^{]*\{/g, '');
    for (const rule of css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(THEME_IDS.length, 5);
  const pairings = new Set(Object.values(THEMES).map((t) => t.fonts.join('|')));
  assert.equal(pairings.size, 5, 'no two themes share a type pairing');
});
