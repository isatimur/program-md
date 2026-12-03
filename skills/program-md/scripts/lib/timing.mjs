// Running time and clock times. Pure functions, tested without a browser.

import { localeFor } from './labels.mjs';

const TIMED = new Set(['piece', 'song', 'hymn', 'reading', 'speech', 'scene', 'moment']);

/** "19:30" to minutes after midnight, or null when the text is not a 24-hour time. */
export function parseClock(text) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(text ?? '').trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** "2027-03-12" to a UTC Date at noon, or null when it is not a real calendar day. */
export function parseDate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text ?? '').trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d, 12));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}

/** Minutes as "2 h 05 min" or "45 min", with the language's short units. */
export function formatDuration(minutes, L) {
  const total = Math.max(0, Math.round(minutes));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} ${L.min}`;
  return m ? `${h} ${L.h} ${String(m).padStart(2, '0')} ${L.min}` : `${h} ${L.h}`;
}

/** Minutes after midnight as a clock time in the language's own style (19:30 or 7:30 PM). */
export function formatClock(minutes, lang) {
  const t = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const date = new Date(Date.UTC(2000, 0, 1, Math.floor(t / 60), t % 60));
  const text = new Intl.DateTimeFormat(localeFor(lang), { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(date);
  return /^\d:\d\d$/.test(text) ? `0${text}` : text;
}

/** A long date such as "Friday 12 March 2027", in the document's language. */
export function formatDate(date, lang) {
  return new Intl.DateTimeFormat(localeFor(lang), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** True when the IANA time zone name is one this runtime knows. */
export function validTimeZone(zone) {
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

/** A short zone name for a day, such as "GMT" or "BST". Empty when unknown. */
export function zoneName(zone, date, lang) {
  try {
    const parts = new Intl.DateTimeFormat(localeFor(lang), { timeZone: zone, timeZoneName: 'short' }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value || '';
  } catch {
    return '';
  }
}

/**
 * Walk the running order. Returns the clock slot of every item, the total
 * running time (talk and music plus intervals) and how many items have no length.
 * `startMin` is the start in minutes after midnight, or null when unknown.
 */
export function computeTiming(items, startMin = null) {
  let cursor = 0;
  let performance = 0;
  let intervalMinutes = 0;
  let intervals = 0;
  let unknown = 0;
  const slots = items.map((item) => {
    if (item.type === 'section') return null;
    const minutes = Number.isFinite(item.minutes) ? item.minutes : 0;
    if (item.type === 'interval') {
      intervals++;
      intervalMinutes += minutes;
    } else if (TIMED.has(item.type || 'piece')) {
      performance += minutes;
      if (!Number.isFinite(item.minutes)) unknown++;
    }
    const slot = { from: cursor, to: cursor + minutes, minutes };
    cursor += minutes;
    return slot;
  });
  const total = performance + intervalMinutes;
  return {
    slots: slots.map((s) => (s ? { ...s, start: startMin === null ? null : startMin + s.from, end: startMin === null ? null : startMin + s.to } : null)),
    total,
    performance,
    intervalMinutes,
    intervals,
    unknown,
    startMin,
    finishMin: startMin === null ? null : startMin + total,
    exact: unknown === 0,
  };
}

/** One sentence about the running time, in the document's language. */
export function runningTimeLine(timing, L) {
  const total = (timing.exact ? '' : `${L.about} `) + formatDuration(timing.total, L);
  let tail;
  if (!timing.intervals) tail = L.noInterval;
  else if (timing.intervals === 1) tail = L.withInterval.replace('{time}', formatDuration(timing.intervalMinutes, L));
  else tail = L.withIntervals.replace('{n}', String(timing.intervals)).replace('{time}', formatDuration(timing.intervalMinutes, L));
  return `${L.runningTime}: ${total}, ${tail}`;
}
