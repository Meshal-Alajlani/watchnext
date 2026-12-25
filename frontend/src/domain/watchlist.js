// The sorting of the watchlist, and what its address says. Pure functions, so they're easy to test and reuse.
import { ALL, inSection, readSection } from './sectionFilter.js';

const LAST_ADDED = 'added';
const HIGHEST_RATED = 'rating';

export const SORT_OPTIONS = [
  { value: LAST_ADDED, label: 'Last added' },
  { value: HIGHEST_RATED, label: 'Highest rated' },
];

/** What the page's address asks for. Anything unknown means the first choice. */
export function readChoices(params) {
  return { section: readSection(params), sort: params.get('sort') === HIGHEST_RATED ? HIGHEST_RATED : LAST_ADDED };
}

/** The same choices for the address. The first ones are left out, so the plain address shows the whole list. */
export function toParams({ section, sort }) {
  return { ...(section !== ALL && { section }), ...(sort !== LAST_ADDED && { sort }) };
}

/** The titles of one section in the chosen order. The API's order is "last added"; titles without a rating come last. */
export function arrange(items, { section, sort }) {
  const chosen = inSection(items, section);
  if (sort === LAST_ADDED) return chosen;
  return [...chosen].sort((a, b) => (b.imdbRating ?? 0) - (a.imdbRating ?? 0));
}
