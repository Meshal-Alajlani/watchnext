// The rules of "Pick for tonight": which titles can come up, how often each one does, and in what order.
// Pure functions without React or the internet, so they're easy to test and to change.
import { SECTIONS } from './sections.js';

const FROM_WATCHLIST = 2 / 3; // how often a saved title comes up, when there are recommendations too
const UNKNOWN_RATING = 6;
const HALF_AS_OFTEN = 8; // the pick this far down the list comes up half as often as the best one

export const ANYTHING = 'all';

export const TONIGHT_OPTIONS = [
  { value: ANYTHING, label: 'Anything' },
  ...Object.values(SECTIONS).map(({ key, label }) => ({ value: key, label })),
];

/** Whether titles of this section are asked for. */
export function wants(choice, section) {
  return choice === ANYTHING || choice === section;
}

/** With Hide 18+ on, a title whose age rating isn't known stays out too, as in the recommendations. */
export function isAllowed(item, hideMature) {
  return !hideMature || (item.ageRating !== null && !item.mature);
}

/** Whether it can be watched already. A card only knows the year; the release date comes with the title's details. */
export function isOut(item, now = new Date()) {
  if (item.released) return new Date(item.released) <= now;
  if (item.seasons?.next && !item.seasons.latest) return false; // a show whose first season is still to come
  return item.year === null || item.year <= now.getFullYear();
}

/** The year alone doesn't tell for this year's titles: December's films are "this year" in January too. */
export function needsReleaseDate(item, now = new Date()) {
  return item.year === null || item.year >= now.getFullYear();
}

/**
 * Every title that can come up, the one to show first at the front.
 * It's a draw: a higher chance usually means earlier. The same `seed` always gives the same order, and when a title
 * leaves, the others keep theirs. So going back to the page shows the title that was there.
 * @param {{saved: object[], picks: object[][]}} titles  picks: one list for each section, best match first
 * @param {string} seed  any text; another one gives another order
 * @returns {{item: object, saved: boolean}[]}
 */
export function lineUp({ saved, picks }, seed) {
  const fromWatchlist = shareOut(FROM_WATCHLIST, saved.map((item) => ({ item, saved: true, chance: chanceOfSaved(item) })));
  const recommended = shareOut(
    1 - FROM_WATCHLIST,
    picks.flatMap((list) => list.map((item, place) => ({ item, saved: false, chance: chanceOfPick(place) }))),
  );
  // Dividing by the chance is what lets the likely ones come first more often (a weighted draw without repeats).
  const turn = ({ item, chance }) => -Math.log(luckOf(`${seed} ${item.id}`)) / chance;
  return withoutDoubles([...fromWatchlist, ...recommended])
    .map((entry) => ({ entry, turn: turn(entry) }))
    .sort((a, b) => a.turn - b.turn)
    .map(({ entry: { item, saved: isSaved } }) => ({ item, saved: isSaved }));
}

// 9 out of 10 comes up four times as often as 6 out of 10.
function chanceOfSaved({ imdbRating }) {
  return Math.max(1, (imdbRating ?? UNKNOWN_RATING) - 5);
}

function chanceOfPick(place) {
  return HALF_AS_OFTEN / (HALF_AS_OFTEN + place);
}

/** Divides `share` over the entries by their chances, so a long watchlist doesn't push the recommendations out. */
function shareOut(share, entries) {
  const total = entries.reduce((sum, { chance }) => sum + chance, 0);
  return entries.map((entry) => ({ ...entry, chance: (share * entry.chance) / total }));
}

// Spirited Away is among the movie picks and among the anime picks.
function withoutDoubles(entries) {
  const seen = new Set();
  return entries.filter(({ item }) => !seen.has(item.id) && seen.add(item.id));
}

/** A number between 0 and 1 that looks random, but is always the same for the same text. */
function luckOf(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return (((hash ^ (hash >>> 16)) >>> 0) + 0.5) / 2 ** 32;
}
