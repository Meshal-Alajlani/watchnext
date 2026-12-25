// The two lists of the "Your ratings" page, and what its address says. Pure functions, so they're easy to test and reuse.
import { ALL, readSection } from './sectionFilter.js';

export const LIKES = 'likes';
export const DISLIKES = 'dislikes';

export const LIST_OPTIONS = [
  { value: LIKES, label: 'Liked' },
  { value: DISLIKES, label: 'Not for me' },
];

/** What the page's address asks for. Anything unknown means the first choice. */
export function readChoices(params) {
  return { section: readSection(params), list: params.get('tab') === DISLIKES ? DISLIKES : LIKES };
}

/** The same choices for the address. The first ones are left out. */
export function toParams({ section, list }) {
  return { ...(section !== ALL && { section }), ...(list !== LIKES && { tab: list }) };
}
