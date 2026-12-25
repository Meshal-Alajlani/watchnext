import { besideWords } from '../../castle/places/ground.js';

const LINKS = 31; // so far down reach the links at the top
const SIZE = { wide: { most: 104, least: 60 }, narrow: { most: 50, least: 44 } };
const HIGH = 96; // for a room that doesn't ask for more
const SEEN = 32; // pixels of it, at least

/**
 * Where the light may fall on this page.
 * @param {import('../../pixel/page.js').Page} page
 * @param {number} x  where its middle should be
 * @param {number} [high]  how high it should be, when there is room
 * @returns {import('./Beam.js').Oval|null}  null: too little of it would be in the window
 */
export function ovalAt(page, x, high = HIGH) {
  const { width, isWide, foot, words, board, field, buttons } = page;
  if (board) {
    const [half, up] = [(board.right - board.x) / 2, (board.bottom - board.y) / 2];
    return round({ x: board.x + half, y: board.y + up, across: Math.min(width * 0.56, Math.max(half, up) * 1.6), up: up * 1.4 });
  }
  const { most, least } = isWide ? SIZE.wide : SIZE.narrow;
  const from = besideWords(page) + (isWide ? 10 : 2);
  const across = Math.max(least, Math.min(most, (width - from) / 2));
  const middle = Math.max(from + across * (isWide ? 1 : 0.95), Math.min(width - across * (isWide ? 0.8 : 0.5), x));
  if (width - (middle - across) < SEEN) return null;
  const isAbove = buttons && buttons.y > under(words) && buttons.right > middle - across; // they can also stand beside the words
  const bottom = (field?.y ?? (isAbove ? buttons.y : foot)) - 2;
  const top = isWide && isBetweenLinks(page, middle, across * 0.72) ? 3 : LINKS;
  const up = Math.min(high / 2, (bottom - top) / 2);
  return round({ x: middle, y: bottom - up, across, up });
}

const under = (words) => Math.max(0, ...words.map((area) => area.bottom));

/** Between the links and the search field there is room up to the edge of the window. */
function isBetweenLinks({ quiet, search, width }, x, half) {
  const links = Math.max(0, ...quiet.map((area) => area.right));
  return x - half > links && x + half < (search?.x ?? width - 60);
}

const round = (oval) => Object.fromEntries(Object.entries(oval).map(([part, value]) => [part, Math.round(value)]));
