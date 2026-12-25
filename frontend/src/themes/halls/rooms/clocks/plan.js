import { besideWords } from '../../../castle/places/ground.js';
import { showTimes } from './showTimes.js';

/** @typedef {{x: number, y: number, radius: number, part: number|null}} Clock  part: how far its show is. null: it stands still */
/** @typedef {import('../../hall/plan.js').HallPlan & {great: Clock & {bottom: number}, small: Clock[]}} ClocksPlan */

const GREAT = { wide: 23, narrow: 17 };
const SMALL = { wide: 11, narrow: 8 };
const MOST = 6;

/** @returns {ClocksPlan} */
export function planClocks(hall) {
  const { middle, top, wall, isWide, freeBays, lamps } = hall;
  const radius = isWide ? GREAT.wide : GREAT.narrow;
  const great = { x: middle, y: top + radius + 4, radius, part: null, bottom: wall - 2 };
  const places = isWide
    ? freeBays.slice(0, MOST).map((x) => ({ x, y: wall - 31 }))
    : [-32, 32].map((aside) => ({ x: middle + aside, y: wall - 14 })).filter(({ x }) => x - SMALL.narrow > besideWords(hall) + 2);
  const times = showTimes();
  const small = places.map((place, i) => ({ ...place, radius: isWide ? SMALL.wide : SMALL.narrow, part: times[i] ?? null }));
  return { ...hall, great, small, lamps: [...lamps, { x: middle, y: great.y, reach: isWide ? 70 : 52 }] };
}
