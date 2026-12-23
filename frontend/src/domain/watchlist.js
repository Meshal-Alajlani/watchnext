// The tabs and the sorting of the watchlist. Pure functions, so they're easy to test and reuse.
import { SECTIONS } from './sections.js';

const ALL = 'all';
const LAST_ADDED = 'added';
const HIGHEST_RATED = 'rating';

export const SORT_OPTIONS = [
  { value: LAST_ADDED, label: 'Last added' },
  { value: HIGHEST_RATED, label: 'Highest rated' },
];

/** What the page's address asks for. Anything unknown means the first choice. */
export function readChoices(params) {
  const section = params.get('section');
  return {
    section: Object.hasOwn(SECTIONS, section) ? section : ALL,
    sort: params.get('sort') === HIGHEST_RATED ? HIGHEST_RATED : LAST_ADDED,
  };
}

/** The same choices for the address. The first ones are left out, so the plain address shows the whole list. */
export function toParams({ section, sort }) {
  return { ...(section !== ALL && { section }), ...(sort !== LAST_ADDED && { sort }) };
}

/** The tabs, each with how many titles it holds. No counts while the list is still loading. */
export function sectionOptions(items) {
  const countOf = (section) => items?.filter((item) => item.section === section).length;
  return [
    { value: ALL, label: 'All', count: items?.length },
    ...Object.values(SECTIONS).map(({ key, label }) => ({ value: key, label, count: countOf(key) })),
  ];
}

/** The titles of one tab in the chosen order. The API's order is "last added"; titles without a rating come last. */
export function arrange(items, { section, sort }) {
  const inTab = section === ALL ? items : items.filter((item) => item.section === section);
  if (sort === LAST_ADDED) return inTab;
  return [...inTab].sort((a, b) => (b.imdbRating ?? 0) - (a.imdbRating ?? 0));
}
