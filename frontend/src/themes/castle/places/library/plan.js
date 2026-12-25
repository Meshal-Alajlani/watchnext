import { moonOver } from '../../scene/moon.js';
import { effortOfSearch } from './searching.js';

/**
 * @typedef {import('../places.js').Plan & {
 *   window: import('../../drawing/window.js').Window, shelves: Shelf[], door: Shelf, ladder: {x: number, top: number, bottom: number},
 *   candles: {x: number, y: number, isLit: boolean}[], lamps: import('../../drawing/light.js').Lamp[]
 * }} LibraryPlan  door: the shelf with something behind it. candles: the upper end of each
 */
/** @typedef {{x: number, top: number, bottom: number, width: number, seed: number}} Shelf */

const SHELF = 32; // wide
const TOP = 30; // below the links
const CANDLES = [[0, 8], [7, 5], [-7, 10]]; // from the middle one, and how high. In the order they are lit
const REACH = [62, 86, 116]; // of their light, with one more burning

/** @returns {LibraryPlan} */
export function planLibrary(page) {
  const { width, foot, isWide, field } = page;
  const wall = (field?.y ?? foot - 14) - 4; // the edge of the desk
  const moon = moonOver(page, wall);
  const half = moon.radius + (isWide ? 4 : 0);
  const window = { x: moon.x, top: 4, bottom: wall - 19, half };
  const shelves = shelvesBeside(window, { width, wall });
  const door = shelves.findLast((shelf) => shelf.x < window.x);
  const lit = effortOfSearch();
  const desk = window.x - 9;
  const candles = CANDLES.map(([x, high], i) => ({ x: desk + x, y: wall - high, isLit: i <= lit }));
  const ladder = { x: isWide ? door.x - SHELF - 4 : 34, top: TOP - 2, bottom: wall };
  return { ...page, wall, moon, window, shelves, door, ladder, candles, lamps: [{ x: desk, y: wall - 14, reach: REACH[lit] * (isWide ? 1.2 : 1) }] };
}

/** From the window to both ends of the room. */
function shelvesBeside({ x: middle, half }, { width, wall }) {
  const shelves = [];
  const add = (x) => shelves.push({ x, top: TOP, bottom: wall, width: SHELF, seed: 100 + Math.round((x - middle) / 10) });
  for (let x = middle - half - 7 - SHELF; x > -SHELF; x -= SHELF) add(x);
  for (let x = middle + half + 7; x < width; x += SHELF) add(x);
  return shelves.sort((a, b) => a.x - b.x);
}
