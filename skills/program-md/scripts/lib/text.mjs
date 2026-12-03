// Text helpers: HTML escaping, text direction, prose and verse to HTML.
// Every piece of user text goes through esc() before it reaches the page.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for HTML text and attribute positions. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

const RTL_CHAR = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u;
const LETTER = /\p{L}/u;

/** Direction of the first strong letter: 'rtl', 'ltr', or 'auto' when there is none. */
export function textDir(text) {
  for (const ch of String(text ?? '')) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LETTER.test(ch)) return 'ltr';
  }
  return 'auto';
}

const RTL_LANGS = new Set(['ar', 'he', 'fa', 'ur', 'ps', 'sd', 'ug', 'yi', 'dv', 'ckb']);

/** Page direction for a BCP 47 language tag. */
export function langDir(lang) {
  return RTL_LANGS.has(String(lang ?? '').toLowerCase().split('-')[0]) ? 'rtl' : 'ltr';
}

const clean = (text) => String(text ?? '').replace(/\r\n?/g, '\n').trim();

/** Prose: a blank line starts a paragraph; a single newline joins lines with a space. */
export function proseToHtml(text) {
  return clean(text)
    .split(/\n[ \t]*\n/)
    .map((block) => block.split('\n').map((l) => l.trim()).filter(Boolean).join(' '))
    .filter(Boolean)
    .map((p) => `<p dir="auto">${esc(p)}</p>`)
    .join('');
}

/** Verse and lyrics: a blank line starts a stanza; every newline stays a line break. */
export function verseToHtml(text) {
  return clean(text)
    .split(/\n[ \t]*\n/)
    .map((block) => block.split('\n').map((l) => l.trimEnd()).filter((l) => l.trim()))
    .filter((lines) => lines.length)
    .map((lines) => `<p class="stanza" dir="auto">${lines.map(esc).join('<br>')}</p>`)
    .join('');
}

/** Length in characters (code points), the way JSON Schema maxLength counts. */
export function charCount(text) {
  return [...String(text ?? '')].length;
}

const WIDE = /[ᄀ-ᅟ⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏가-힣豈-﫿︰-﹯＀-｠￠-￦]/;

/** Rough width in "narrow letters": East Asian characters count double. Used to estimate line wraps. */
export function textWidth(text) {
  let w = 0;
  for (const ch of String(text ?? '')) w += WIDE.test(ch) ? 2 : 1;
  return w;
}

/** A URL the engine may link to: http or https only. */
export function safeUrl(url) {
  const s = String(url ?? '').trim();
  return /^https?:\/\/[^\s<>"']+$/i.test(s) ? s : '';
}

/** A short file-name slug from any text. Falls back to "programme". */
export function slug(text) {
  const s = String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return s || 'programme';
}
