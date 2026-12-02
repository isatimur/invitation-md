// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import engraved from './engraved.mjs';
import minimal from './minimal.mjs';
import garden from './garden.mjs';
import party from './party.mjs';
import deco from './deco.mjs';

export const THEMES = Object.fromEntries([engraved, minimal, garden, party, deco].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'engraved';

/** The three themes to preview first for each kind of event. */
export const RECOMMEND = {
  wedding: ['engraved', 'garden', 'deco'],
  birthday: ['party', 'garden', 'minimal'],
  'baby-shower': ['garden', 'party', 'minimal'],
  dinner: ['deco', 'engraved', 'minimal'],
  launch: ['minimal', 'deco', 'party'],
};
