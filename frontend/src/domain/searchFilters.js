// Sorting and filtering for search results. Pure functions, so they're easy to test and reuse.

export const SORT_OPTIONS = [
  { value: 'match', label: 'Best match' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

export const DECADE_OPTIONS = [
  { value: 'any', label: 'Any year' },
  { value: '2020', label: '2020s' },
  { value: '2010', label: '2010s' },
  { value: '2000', label: '2000s' },
  { value: '1990', label: '1990s' },
  { value: '1980', label: '1980s' },
  { value: 'older', label: 'Before 1980' },
];

const [BEST_MATCH] = SORT_OPTIONS;
const [ANY_YEAR] = DECADE_OPTIONS;

/** What the page's address asks for. Anything unknown means the first choice. */
export function readFilters(params) {
  return {
    sort: valueIn(SORT_OPTIONS, params.get('sort')),
    decade: valueIn(DECADE_OPTIONS, params.get('decade')),
  };
}

/** The same choices for the address. The first ones are left out. */
export function toParams({ sort, decade }) {
  return { ...(sort !== BEST_MATCH.value && { sort }), ...(decade !== ANY_YEAR.value && { decade }) };
}

function valueIn(options, value) {
  return (options.find((option) => option.value === value) ?? options[0]).value;
}

function inDecade(year, decade) {
  if (decade === 'any') return true;
  if (!year) return false;
  if (decade === 'older') return year < 1980;
  const start = Number(decade);
  return year >= start && year < start + 10;
}

/** The results that match the filters, in the chosen order. "Best match" keeps the API's order. */
export function applySearchFilters(items, { sort, decade }) {
  const matching = items.filter((item) => inDecade(item.year, decade));
  if (sort === 'newest') return [...matching].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
  if (sort === 'oldest') return [...matching].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
  return matching;
}
