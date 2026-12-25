import { moonOver } from '../../scene/moon.js';
import { besideWords, groundBelow } from '../ground.js';
import { BOTTLE } from './bottle.js';
import { savedTitles } from './savedTitles.js';

/**
 * @typedef {import('../places.js').Plan & {
 *   bays: Bay[], darkUntil: number, window: {x: number, top: number, bottom: number, half: number}, racks: Rack[], bottles: Bottle[],
 *   barrels: {x: number, y: number, radius: number}[], candle: {x: number, y: number}, lamps: import('../../drawing/light.js').Lamp[]
 * }} CellarPlan  bays: the parts of the vault, each under its own arch. darkUntil: left of it, behind the page's words, nothing is seen
 */
/** @typedef {{x: number, half: number}} Bay */
/** @typedef {{x: number, right: number, top: number, bottom: number}} Rack */
/** @typedef {{x: number, y: number, kind: number, isChosen: boolean}} Bottle  its place is its upper left corner. kind: 0 a movie, 1 TV, 2 anime */

export const SHELF = 17; // from one board to the next
export const POST = 3;
const BAY = { narrow: 52, wide: 76 }; // half of its width
const SHELVES = 2;
const NARROWEST = 34; // rack

/** @returns {CellarPlan} */
export function planCellar(page) {
  const { isWide } = page;
  const wall = groundBelow(page);
  const moon = moonOver(page, wall);
  const darkUntil = besideWords(page) + 4;
  const bays = baysBeside(page, moon, isWide ? BAY.wide : BAY.narrow);
  const window = { x: moon.x, top: Math.max(5, moon.y - moon.radius - 4), bottom: wall - (isWide ? 31 : 38), half: isWide ? 35 : 24 };
  const racks = racksIn(page, bays, { wall, moon, from: darkUntil + 4, high: SHELVES * SHELF });
  const barrels = isWide ? [-27, 0, 27].map((x) => ({ x: moon.x + x, y: wall - 13, radius: 12 })) : [];
  const candle = isWide ? { x: moon.x - 14, y: wall - 34 } : { x: racks[0].x + 9, y: racks[0].top - 9 };
  return {
    ...page, wall, moon, bays, darkUntil, window, racks, barrels, candle,
    bottles: fillRacks(racks, candle),
    lamps: [{ x: candle.x, y: candle.y + 4, reach: isWide ? 150 : 88 }],
  };
}

function baysBeside({ width }, moon, half) {
  const bays = [];
  for (let x = moon.x - Math.ceil((moon.x + half) / (2 * half)) * 2 * half; x - half < width; x += half * 2) {
    bays.push({ x, half });
  }
  return bays;
}

/** On a phone below the window, otherwise in all the other bays. */
function racksIn({ isWide, width }, bays, { wall, moon, from, high }) {
  const [top, bottom] = [wall - high, wall];
  if (!isWide) {
    const bay = bays.find(({ x }) => x === moon.x);
    return [{ x: Math.max(from, bay.x - bay.half + 5), right: width + POST, top, bottom }];
  }
  return bays
    .filter((bay) => bay.x !== moon.x)
    .map((bay) => ({ x: Math.max(from + 6, bay.x - bay.half + 7), right: Math.min(width + POST, bay.x + bay.half - 6), top, bottom }))
    .filter((rack) => rack.right - rack.x > NARROWEST);
}

/** The first bottles lie nearest to the candle. Those that aren't in the chosen list stay, but nobody looks at them. */
function fillRacks(racks, candle) {
  const places = racks.flatMap(({ x, right, top, bottom }) => {
    const across = Math.floor((right - x - POST * 2 + 1) / (BOTTLE.width + 1));
    const rows = Math.round((bottom - top) / SHELF);
    return Array.from({ length: across * rows }, (_, i) => ({
      x: x + POST + (i % across) * (BOTTLE.width + 1), y: bottom - 2 - BOTTLE.height - Math.floor(i / across) * SHELF,
    }));
  });
  const distance = ({ x, y }) => Math.abs(x - candle.x) + (y - candle.y) * 0.4;
  places.sort((a, b) => distance(a) - distance(b));
  const { kinds, chosen } = savedTitles();
  const bottles = kinds.flatMap((count, kind) => Array.from({ length: count }, () => ({ kind, isChosen: chosen < 0 || chosen === kind })));
  return bottles.slice(0, places.length).map((bottle, i) => ({ ...places[i], ...bottle }));
}
