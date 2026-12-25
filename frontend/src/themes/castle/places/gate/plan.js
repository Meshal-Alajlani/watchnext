import { FAR_CASTLE } from '../../drawing/farCastle.js';
import { moonOver } from '../../scene/moon.js';
import { besideWords, groundBelow } from '../ground.js';
import { countShows } from './showsOnPage.js';

/**
 * @typedef {import('../places.js').Plan & {
 *   gate: {x: number, right: number, top: number}, pillars: {x: number, top: number}[], fenceFrom: number, bars: number,
 *   castle: {x: number, y: number}, way: {x: number, y: number}[], lanterns: Lantern[]
 * }} GatePlan  pillars: their left edges. fenceFrom: left of it there is only the low wall. bars: how high they are. way: from the gate up to the castle
 */
/** @typedef {{x: number, y: number, isBig: boolean, isLit: boolean}} Lantern  its place is the middle of its foot */

export const PILLAR = 13;
const SIZES = {
  narrow: { gate: 46, bars: 25, pillar: 31, every: 58 },
  wide: { gate: 48, bars: 22, pillar: 28, every: 62 },
};
const LAMPS = 5; // along the way

/** @returns {GatePlan} */
export function planGate(page) {
  const { width, isWide } = page;
  const wall = groundBelow(page);
  const moon = moonOver(page, wall);
  const size = isWide ? SIZES.wide : SIZES.narrow;
  const castle = { x: isWide ? moon.x + 8 : Math.max(moon.x - FAR_CASTLE.width + 16, besideWords(page) + 2), y: wall - 27 };
  const x = isWide ? castle.x + 6 : Math.max(width - size.gate - PILLAR - 15, besideWords(page) + 9);
  const gate = { x, right: x + size.gate, top: wall - size.bars - 4 };
  const fenceFrom = Math.max(besideWords(page) + 10, isWide ? 0 : x - PILLAR);
  const pillars = pillarsOf(page, gate, size, fenceFrom).map((left) => ({ x: left, top: wall - size.pillar }));
  const way = wayFrom(gate, castle, wall);
  return { ...page, wall, moon, gate, pillars, fenceFrom, bars: size.bars, castle, way, lanterns: lightLanterns(pillars, way, gate, isWide) };
}

/** One at each side of the gate, and then along the fence as far as it goes. */
function pillarsOf({ width }, gate, { every }, fenceFrom) {
  const [left, right] = [[], []];
  for (let x = gate.x - PILLAR; x >= fenceFrom; x -= every) left.push(x);
  for (let x = gate.right; x < width - 4; x += every) right.push(x);
  return [...left, ...right];
}

/** The way winds up the hill. */
function wayFrom(gate, castle, wall) {
  const from = { x: (gate.x + gate.right) >> 1, y: wall - 1 };
  const to = { x: castle.x + 34, y: castle.y };
  return Array.from({ length: 41 }, (_, i) => {
    const part = i / 40;
    const swing = Math.sin(part * Math.PI * 2) * 11 * (1 - part * 0.5);
    return { x: Math.round(from.x + (to.x - from.x) * part + swing), y: Math.round(from.y + (to.y - from.y) * part) };
  });
}

/** Nearest to the gate first, so one more show is one more light farther out. On a phone there's more room on the way than beside it. */
function lightLanterns(pillars, way, gate, isWide) {
  const middle = (gate.x + gate.right) / 2;
  const onPillars = pillars
    .map(({ x, top }) => ({ x: x + (PILLAR >> 1), y: top - 3, isBig: true }))
    .sort((a, b) => Math.abs(a.x - middle) - Math.abs(b.x - middle));
  const alongWay = Array.from({ length: LAMPS }, (_, i) => way[Math.round(((i + 1) / (LAMPS + 1)) * 40)]).map(({ x, y }, i) => ({
    x: x + (i & 1 ? -5 : 5), y, isBig: false,
  }));
  const shows = countShows();
  const atGate = isWide ? onPillars.length : 2;
  return [...onPillars.slice(0, atGate), ...alongWay, ...onPillars.slice(atGate)].map((lantern, i) => ({ ...lantern, isLit: i < shows }));
}
