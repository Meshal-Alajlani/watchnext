// The chips that narrow a mixed list down to movies, TV or anime. Pure functions, so any list with a `section` can use them.
import { SECTIONS } from './sections.js';

export const ALL = 'all';

/** The section the page's address asks for. Anything unknown means all of them. */
export function readSection(params) {
  const section = params.get('section');
  return Object.hasOwn(SECTIONS, section) ? section : ALL;
}

/** The chips, each with how many titles it holds. No counts while the list is still loading. */
export function sectionOptions(items) {
  return [
    { value: ALL, label: 'All', count: items?.length },
    ...Object.values(SECTIONS).map(({ key, label }) => ({ value: key, label, count: items && inSection(items, key).length })),
  ];
}

export function inSection(items, section) {
  return section === ALL ? items : items.filter((item) => item.section === section);
}
