import { randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';

// [in the dark, at rest, in the light] of what lies there: gold for movies, silver for TV shows, red stones for anime.
const KINDS = [
  ['#5a3c17', '#b98a3c', '#f6d486'],
  ['#2f2826', '#7f7672', '#e9e1d4'],
  ['#4c0e18', '#9c2130', '#e8565c'],
];
const STONE = 2; // the kind that isn't a coin
const EDGE = inkOf('#1c0f08');
const LEAST = 8;
const COIN = { width: 5, height: 2 }; // height: from one row of them to the next

/**
 * @typedef {{x: number, y: number, kind: number, isBright: boolean}} Coin
 * @typedef {{coins: Coin[], chosen: number, top: number}} Heap  chosen: the kind that is shown on the page, -1 for all
 */

/** The heap in and around the chest. It grows quickly at first, and then slower and slower. @returns {Heap} */
export function heapOf({ middle, floor, half, saved: { kinds, chosen }, most }) {
  const count = kinds.reduce((sum, kind) => sum + kind, 0);
  if (!count) return { coins: [], chosen, top: floor };
  const part = Math.min(1, Math.log2(count + 1) / 6.5);
  const [high, wide] = [Math.round(LEAST + (most - LEAST) * part), Math.round(half * (0.55 + 0.42 * part))];
  const random = randomFrom(7);
  /** From the left to the right: gold, silver, red stones. Where two of them meet they are mixed. */
  const kindAt = (part) => {
    let left = Math.max(0, Math.min(0.999, part + (random() - 0.5) * 0.36)) * count;
    return Math.max(0, kinds.findIndex((kind) => (left -= kind) < 0));
  };
  const coins = [];
  for (let y = floor - high; y < floor; y += COIN.height) {
    const reach = wide * Math.sqrt(1 - ((floor - y - 1) / (high + 1)) ** 1.5);
    for (let x = -reach + random() * COIN.width; x < reach - 3; x += COIN.width - 1) {
      const part = (x / wide + 1) / 2;
      coins.push({ x: Math.round(middle + x), y: y + (random() < 0.4 ? 1 : 0), kind: kindAt(part), isBright: random() < 0.42 - part * 0.3 });
    }
  }
  return { coins, chosen, top: floor - high };
}

/** @param {Heap} heap */
export function paintHeap(sheet, { coins, chosen }) {
  const inks = KINDS.map((colors) => colors.map(inkOf));
  for (const { x, y, kind, isBright } of coins) {
    const [dark, rest, bright] = chosen >= 0 && kind !== chosen ? [EDGE, inks[kind][0], inks[kind][0]] : inks[kind];
    if (kind === STONE) {
      sheet.box(x + 1, y, 2, 3, rest);
      sheet.box(x, y + 1, 4, 1, rest);
      sheet.put(x + 1, y + 1, bright);
      continue;
    }
    sheet.box(x, y + 1, COIN.width, 2, dark);
    sheet.box(x, y, COIN.width - 1, 2, rest);
    if (isBright) sheet.box(x + 1, y, 3, 1, bright);
  }
}

/** What jumps up when somebody reaches into it. */
export const colorOf = (coin) => KINDS[coin.kind][2];
