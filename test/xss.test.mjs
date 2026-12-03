// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every field, theme, paper and output;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderBooklet, renderSheet, renderWeb, renderPreview } from '../skills/program-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/program-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/program-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A document that puts `s` in every text field. */
function hostile(s) {
  return {
    kind: 'play',
    lang: 'en',
    event: { title: s, subtitle: s, organiser: s, venue: s, address: s, date: '2027-03-12', time: '19:30', timezone: 'Europe/London', webUrl: 'https://example.com/ok' },
    welcome: s,
    acknowledgements: s,
    sponsors: [s, s],
    labels: { interval: s, thanks: s, welcome: s, type: { scene: s, hymn: s } },
    items: [
      { type: 'section', title: s, subtitle: s },
      { type: 'scene', title: s, subtitle: s, by: s, performers: [s, s], minutes: 5, text: s, note: s },
      { type: 'hymn', title: s, by: s, performers: s, minutes: 3, text: `${s}\n\n${s}` },
      { type: 'interval', title: s, minutes: 10 },
    ],
    people: [{ heading: s, members: [s, { name: s, role: s, bio: s }] }],
    crew: [{ role: s, name: s }],
  };
}

/** No raw attack markup, no event handler attributes, no extra scripts. */
function assertSafe(html, label, scripts) {
  assert.equal((html.match(/<script\b/gi) || []).length, scripts, `${label}: script count`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    // Look at attribute names only: drop quoted values, which hold escaped text.
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  for (const raw of ['<img src=x', '<iframe', '<svg onload', '<b onmouseover', '</title><script', '</style><script', '<script>alert']) {
    assert.ok(!html.includes(raw), `${label}: raw ${raw}`);
  }
  assert.doesNotMatch(html, /<[^>]*\sjavascript:/i, `${label}: javascript: URL in a tag`);
}

test('attack strings in every field, theme, paper and output are escaped', () => {
  for (const attack of ATTACKS) {
    const doc = hostile(attack);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        const at = `${theme}/${paper}: ${attack}`;
        assertSafe(renderBooklet(doc, { theme, paper }), `booklet ${at}`, 1);
        assertSafe(renderBooklet(doc, { theme, paper, imposed: false }), `pages ${at}`, 1);
        assertSafe(renderSheet(doc, { theme, paper }), `sheet ${at}`, 1);
      }
      assertSafe(renderWeb(doc, { theme }), `web ${theme}: ${attack}`, 0);
    }
    assertSafe(renderPreview(doc, { themes: THEME_IDS }), `preview: ${attack}`, 1);
  }
});

test('the escaped text is still there, as text', () => {
  const html = renderWeb(hostile('<b>x</b> & "y"'), { theme: 'concert' });
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt; &amp; &quot;y&quot;'));
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = { event: { title: 'T' }, items: [{ title: 'A', minutes: 1 }], lang: 'en" onload="alert(1)' };
  const html = renderBooklet(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang', 1);
});

test('a web address that is not http(s) never reaches a link or a QR code', () => {
  const doc = { ...hostile('x'), event: { title: 'T', webUrl: 'javascript:alert(1)', date: '2027-03-12' } };
  for (const html of [renderBooklet(doc), renderSheet(doc), renderWeb(doc)]) {
    assert.doesNotMatch(html, /class="b-qr"/);
    assert.doesNotMatch(html, /javascript:/);
  }
});

test('the calendar link carries hostile text as encoded data, not markup', () => {
  const html = renderWeb(hostile('"><script>alert(1)</script>'), { theme: 'jazz' });
  const href = html.match(/<a class="cal" href="([^"]*)"/)[1];
  assert.doesNotMatch(href, /[<>"]/);
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '\n\n', 'مرحبا', 'שלום', '種', '🎻', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261203;
  const CASES = 120;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const s = text(14);
    const doc = hostile(s);
    doc.items[1].text = text(30);
    doc.welcome = text(30);
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderBooklet(doc, { theme }), `case ${i}`, 1);
      assertSafe(renderWeb(doc, { theme }), `web case ${i}`, 0);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, text ${JSON.stringify(s)})`;
      throw e;
    }
  }
});
