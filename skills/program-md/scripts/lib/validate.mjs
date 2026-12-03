// Validate a programme document. Zero dependencies: this mirrors
// schema/program-md.schema.json, and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { LABELS } from './labels.mjs';
import { charCount, safeUrl } from './text.mjs';
import { parseClock, parseDate, validTimeZone } from './timing.mjs';

export const KINDS = ['concert', 'play', 'ceremony'];
export const ITEM_TYPES = ['piece', 'song', 'hymn', 'reading', 'speech', 'scene', 'moment', 'section', 'interval'];
export const TIMES = ['durations', 'clock', 'none'];
export const LIMITS = {
  event: { title: 120, subtitle: 160, organiser: 100, venue: 120, address: 160, webUrl: 200, timezone: 60 },
  item: { title: 140, subtitle: 120, by: 100, performers: 240, text: 1800, note: 900, minutes: 600 },
  group: { heading: 80, members: 80 },
  person: { name: 80, role: 80, bio: 360 },
  crew: { role: 60, name: 100 },
  top: { welcome: 1200, acknowledgements: 900, sponsor: 80 },
  counts: { items: 120, groups: 20, crew: 60, sponsors: 40, performers: 20 },
};
export const REQUIRED = ['event', 'items'];
export const TOP_FIELDS = ['$schema', 'kind', 'event', 'items', 'people', 'crew', 'welcome', 'acknowledgements', 'sponsors', 'theme', 'paper', 'lang', 'labels', 'times', 'contents', 'runningTime'];
export const EVENT_FIELDS = ['title', 'subtitle', 'organiser', 'date', 'time', 'timezone', 'venue', 'address', 'webUrl'];
export const ITEM_FIELDS = ['type', 'title', 'subtitle', 'by', 'performers', 'minutes', 'text', 'note'];
export const GROUP_FIELDS = ['heading', 'members'];
export const PERSON_FIELDS = ['name', 'role', 'bio'];
export const CREW_FIELDS = ['role', 'name'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;

const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const text = (where, value, { max, required = false } = {}) => {
    if (value === undefined) {
      if (required) err(`"${where}" is required`);
      return;
    }
    if (typeof value !== 'string') return err(`"${where}" must be text`);
    if (required && value.trim() === '') return err(`"${where}" is required and must be non-empty text`);
    if (max && charCount(value) > max) err(`"${where}" has ${charCount(value)} characters; the limit is ${max}`);
  };
  const unknown = (where, obj, allowed) => {
    for (const key of Object.keys(obj)) if (!allowed.includes(key)) err(`unknown field "${where}${key}" (allowed: ${allowed.join(', ')})`);
  };
  const list = (where, value, max) => {
    if (value === undefined) return false;
    if (!Array.isArray(value)) {
      err(`"${where}" must be a list`);
      return false;
    }
    if (value.length > max) err(`"${where}" has ${value.length} entries; the limit is ${max}`);
    return true;
  };

  unknown('', doc, TOP_FIELDS);
  for (const key of REQUIRED) if (doc[key] === undefined) err(`"${key}" is required`);
  text('$schema', doc.$schema);
  if (doc.kind !== undefined && !KINDS.includes(doc.kind)) err(`"kind" is "${doc.kind}"; use one of: ${KINDS.join(', ')}`);
  if (doc.theme !== undefined && !THEME_IDS.includes(doc.theme)) err(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (doc.paper !== undefined && !PAPER_IDS.includes(doc.paper)) err(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (doc.times !== undefined && !TIMES.includes(doc.times)) err(`"times" is "${doc.times}"; use one of: ${TIMES.join(', ')}`);
  if (doc.lang !== undefined && (typeof doc.lang !== 'string' || !LANG.test(doc.lang))) err(`"lang" is ${JSON.stringify(doc.lang)}; use a language tag such as "en", "pt-PT" or "ar"`);
  if (doc.contents !== undefined && typeof doc.contents !== 'boolean' && doc.contents !== 'auto') err('"contents" must be true, false or "auto"');
  if (doc.runningTime !== undefined && typeof doc.runningTime !== 'boolean') err('"runningTime" must be true or false');
  text('welcome', doc.welcome, { max: LIMITS.top.welcome });
  text('acknowledgements', doc.acknowledgements, { max: LIMITS.top.acknowledgements });

  // event
  const ev = doc.event;
  if (ev !== undefined) {
    if (!isObject(ev)) err('"event" must be an object');
    else {
      unknown('event.', ev, EVENT_FIELDS);
      text('event.title', ev.title, { max: LIMITS.event.title, required: true });
      for (const k of ['subtitle', 'organiser', 'venue', 'address', 'timezone']) text(`event.${k}`, ev[k], { max: LIMITS.event[k] });
      if (ev.date !== undefined && !parseDate(ev.date)) err(`"event.date" is ${JSON.stringify(ev.date)}; use a real day as YYYY-MM-DD, such as "2027-03-12"`);
      if (ev.time !== undefined && parseClock(ev.time) === null) err(`"event.time" is ${JSON.stringify(ev.time)}; use 24-hour HH:MM, such as "19:30"`);
      if (typeof ev.timezone === 'string' && !validTimeZone(ev.timezone)) err(`"event.timezone" is "${ev.timezone}"; use an IANA name such as "Europe/London"`);
      if (ev.webUrl !== undefined) {
        text('event.webUrl', ev.webUrl, { max: LIMITS.event.webUrl });
        if (typeof ev.webUrl === 'string' && !safeUrl(ev.webUrl)) err('"event.webUrl" must be a web address that starts with http:// or https://');
        else if (typeof ev.webUrl === 'string' && new TextEncoder().encode(ev.webUrl).length > 213) err('"event.webUrl" is too long for a QR code (213 bytes at most)');
      }
    }
  }
  if (doc.times === 'clock' && isObject(ev) && ev.time === undefined) err('"times" is "clock", so "event.time" is required');
  if (isObject(ev) && ev.timezone !== undefined && ev.date === undefined) warnings.push('"event.timezone" is set without "event.date"; the zone name needs a date, so it is left out');

  // items
  if (list('items', doc.items, LIMITS.counts.items)) {
    if (doc.items.length === 0) err('"items" is empty; add at least one entry to the running order');
    doc.items.forEach((item, i) => {
      const at = `items[${i}]`;
      if (!isObject(item)) return err(`"${at}" must be an object`);
      unknown(`${at}.`, item, ITEM_FIELDS);
      if (item.type !== undefined && !ITEM_TYPES.includes(item.type)) err(`"${at}.type" is "${item.type}"; use one of: ${ITEM_TYPES.join(', ')}`);
      const type = ITEM_TYPES.includes(item.type) ? item.type : 'piece';
      text(`${at}.title`, item.title, { max: LIMITS.item.title, required: type !== 'interval' });
      for (const k of ['subtitle', 'by', 'text', 'note']) text(`${at}.${k}`, item[k], { max: LIMITS.item[k] });
      if (item.performers !== undefined) {
        if (Array.isArray(item.performers)) {
          if (item.performers.length > LIMITS.counts.performers) err(`"${at}.performers" has ${item.performers.length} entries; the limit is ${LIMITS.counts.performers}`);
          item.performers.forEach((p, j) => text(`${at}.performers[${j}]`, p, { max: 100, required: true }));
        } else text(`${at}.performers`, item.performers, { max: LIMITS.item.performers });
      }
      if (item.minutes !== undefined) {
        if (!Number.isInteger(item.minutes) || item.minutes < 0 || item.minutes > LIMITS.item.minutes) err(`"${at}.minutes" must be a whole number from 0 to ${LIMITS.item.minutes}`);
      } else if (type === 'interval') err(`"${at}.minutes" is required for an interval`);
      else if (type !== 'section' && doc.kind !== 'ceremony') warnings.push(`"${at}" (${item.title || type}) has no "minutes", so the running time is approximate`);
    });
    if (doc.items.length && doc.items.every((it) => isObject(it) && (it.type === 'section' || it.type === 'interval'))) err('"items" holds only sections and intervals; add at least one real entry');
  }

  // people
  if (list('people', doc.people, LIMITS.counts.groups)) {
    doc.people.forEach((group, i) => {
      const at = `people[${i}]`;
      if (!isObject(group)) return err(`"${at}" must be an object`);
      unknown(`${at}.`, group, GROUP_FIELDS);
      text(`${at}.heading`, group.heading, { max: LIMITS.group.heading });
      if (!list(`${at}.members`, group.members, LIMITS.group.members)) return err(`"${at}.members" is required and must be a list`);
      group.members.forEach((p, j) => {
        const pat = `${at}.members[${j}]`;
        if (typeof p === 'string') return text(pat, p, { max: LIMITS.person.name, required: true });
        if (!isObject(p)) return err(`"${pat}" must be a name or an object`);
        unknown(`${pat}.`, p, PERSON_FIELDS);
        text(`${pat}.name`, p.name, { max: LIMITS.person.name, required: true });
        text(`${pat}.role`, p.role, { max: LIMITS.person.role });
        text(`${pat}.bio`, p.bio, { max: LIMITS.person.bio });
      });
    });
  }

  // crew
  if (list('crew', doc.crew, LIMITS.counts.crew)) {
    doc.crew.forEach((c, i) => {
      const at = `crew[${i}]`;
      if (!isObject(c)) return err(`"${at}" must be an object with "role" and "name"`);
      unknown(`${at}.`, c, CREW_FIELDS);
      text(`${at}.role`, c.role, { max: LIMITS.crew.role, required: true });
      text(`${at}.name`, c.name, { max: LIMITS.crew.name, required: true });
    });
  }

  // sponsors
  if (list('sponsors', doc.sponsors, LIMITS.counts.sponsors)) doc.sponsors.forEach((s, i) => text(`sponsors[${i}]`, s, { max: LIMITS.top.sponsor, required: true }));

  // labels
  if (doc.labels !== undefined) {
    if (!isObject(doc.labels)) err('"labels" must be an object');
    else {
      const allowed = Object.keys(LABELS.en);
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!allowed.includes(k)) err(`unknown label "labels.${k}" (allowed: ${allowed.join(', ')})`);
        else if (k === 'type') {
          if (!isObject(v)) err('"labels.type" must be an object');
          else for (const [tk, tv] of Object.entries(v)) {
            if (!Object.keys(LABELS.en.type).includes(tk)) err(`unknown label "labels.type.${tk}" (allowed: ${Object.keys(LABELS.en.type).join(', ')})`);
            else text(`labels.type.${tk}`, tv, { max: 40 });
          }
        } else text(`labels.${k}`, v, { max: 80 });
      }
    }
  }

  if (isObject(ev) && ev.webUrl === undefined && !errors.length) warnings.push('no "event.webUrl": the back cover will have no QR code for the phone version');
  return { errors, warnings };
}
