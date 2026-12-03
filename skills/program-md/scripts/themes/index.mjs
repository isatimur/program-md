// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import concert from './concert.mjs';
import playbill from './playbill.mjs';
import recital from './recital.mjs';
import memorial from './memorial.mjs';
import jazz from './jazz.mjs';

export const THEMES = Object.fromEntries([concert, playbill, recital, memorial, jazz].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'concert';

/** The three themes the preview shows first for each kind of programme. */
export const SUGGESTED = {
  concert: ['concert', 'jazz', 'recital'],
  play: ['playbill', 'recital', 'concert'],
  ceremony: ['concert', 'memorial', 'recital'],
};
