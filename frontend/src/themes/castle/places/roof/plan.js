import { randomFrom } from '../../../pixel/chance.js';
import { moonOver } from '../../scene/moon.js';
import { besideWords, groundBelow } from '../ground.js';

/**
 * @typedef {{x: number, top: number, width: number, isNear: boolean, hasRoof: boolean, hasClock: boolean}} Tower
 * @typedef {{left: number, from: number, to: number, right: number, high: number, chimneys: number[]}} Slope  a roof: it rises
 *   from left to the ridge between from and to, and falls until right. chimneys: where they stand on the ridge
 * @typedef {import('../places.js').Plan & {
 *   from: number, towers: Tower[], windows: {x: number, y: number, isNear: boolean}[], lit: number,
 *   slopes: Slope[], smoke: {x: number, y: number}[], perch: {x: number, y: number}, tree: {x: number, y: number, seed: number}
 * }} RoofPlan  from: what is high begins there, beside the words. windows: in the order they are lit. perch: where the gargoyle sits
 */

// From the moon: [where it begins, width, height as a part of what fits, has a roof, has the clock]
const TOWERS = {
  wide: [[-104, 10, 0.62, true], [-95, 18, 0.42, false], [-80, 17, 0.98, true, true], [-64, 12, 0.5, false], [86, 11, 0.8, true], [96, 16, 0.44, false], [168, 9, 0.62, true]],
  narrow: [[-86, 8, 0.44, true], [-79, 11, 0.3, false], [-70, 15, 0.8, true, true], [-56, 9, 0.36, false]],
};
const FAR = { every: 24, more: 26, high: 9, higher: 20 }; // the ones that look out of the mist
const HIGHEST = 58;
export const CHIMNEY = 9; // how high
const POINT = 1.35; // so many times its width a tower needs for its roof

/** @returns {RoofPlan} */
export function planRoof(page, { tally }) {
  const { width, isWide } = page;
  const wall = groundBelow(page, 10);
  const moon = moonOver(page, wall);
  const from = besideWords(page) + 6;
  const slopes = slopesOf(moon, from, width, isWide);
  const perch = { x: moon.x - (isWide ? 3 : 4), y: wall - slopes[0].high };
  const near = nearTowers(page, wall, moon, from);
  const towers = [...farTowers({ width, wall, moon, from }), ...near];
  const tree = isWide ? { x: moon.x + 44, y: wall + 2, seed: 24 } : { x: width - 8, y: wall - 4, seed: 71 };
  return { ...page, wall, moon, from, slopes, perch, towers, tree, smoke: slopes.flatMap(({ chimneys, high }) => chimneys.map((x) => ({ x, y: wall - high - CHIMNEY }))), windows: windowsOf(towers, wall, moon), lit: tally.numbers?.sectionLikes?.anime ?? 0 };
}

function slopesOf(moon, from, width, isWide) {
  const slope = (middle, half, high, ...chimneys) => {
    const side = Math.round(high * 0.8);
    return { left: middle - half - side, from: middle - half, to: middle + half, right: middle + half + side, high, chimneys: chimneys.map((at) => middle + at) };
  };
  if (!isWide) return [slope(moon.x - 5, 27, 15, -21)];
  const others = [
    slope(moon.x + 138, 30, 10, 18), slope(moon.x + 212, 20, 17), slope(moon.x + 282, 36, 9, -22), slope(moon.x + 372, 26, 14, 14),
    slope(moon.x - 172, 26, 9, 10), slope(moon.x - 246, 24, 14), slope(moon.x - 322, 30, 8, -12),
  ];
  return [slope(moon.x - 6, 34, 17, -28), ...others.filter(({ left }) => left > from && left < width)];
}

function nearTowers({ width, isWide, quiet }, wall, moon, from) {
  const highest = Math.min(HIGHEST, wall - (isWide ? 26 : 40));
  return TOWERS[isWide ? 'wide' : 'narrow']
    .map(([start, wide, part, hasRoof, hasClock = false]) => {
      const x = moon.x + start;
      const roof = hasRoof ? Math.round(wide * POINT) : 4;
      const above = quiet.filter((area) => x < area.right + 4 && x + wide > area.x - 4 && area.bottom < wall);
      const room = wall - Math.max(2, ...above.map((area) => area.bottom + 4)) - roof;
      return { x, width: wide, top: wall - Math.max(8, Math.min(Math.round(highest * part), room)), isNear: true, hasRoof, hasClock };
    })
    .filter(({ x }) => x >= from && x < width);
}

/** Only their upper ends can be seen. None stands before the moon. */
function farTowers({ width, wall, moon, from }) {
  const random = randomFrom(53);
  const towers = [];
  for (let x = from + 8; x < width - 4; x += FAR.every + Math.round(random() * FAR.more)) {
    const wide = 6 + Math.round(random() * 4);
    const top = wall - FAR.high - Math.round(random() * FAR.higher);
    if (Math.abs(x + wide / 2 - moon.x) > moon.radius + 6) towers.push({ x, width: wide, top, isNear: false, hasRoof: random() < 0.75, hasClock: false });
  }
  return towers;
}

/** The first ones to be lit are those near the moon. */
function windowsOf(towers, wall, moon) {
  const random = randomFrom(9);
  const windows = towers.flatMap(({ x, top, width, isNear, hasClock }) => {
    const columns = width > 14 ? [0.24, 0.5, 0.76] : width > 9 ? [0.32, 0.68] : [0.5];
    const rows = [];
    for (let y = top + (hasClock ? 16 : 5); y < wall - (isNear ? 7 : 4); y += isNear ? 7 : 6) rows.push(y);
    return rows.flatMap((y) => columns.map((part) => ({ x: Math.round(x + width * part) - 1, y, isNear, at: Math.abs(x - moon.x) / 60 + random() * 2 })));
  });
  return windows.sort((a, b) => a.at - b.at);
}
