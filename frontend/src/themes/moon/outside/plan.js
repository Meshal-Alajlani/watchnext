import { NAME_SIZE } from './wall.js';

/**
 * @typedef {import('../../castle/places/places.js').Plan & {
 *   windows: {x: number, y: number, isLit: boolean}[], tower: {x: number, right: number}|null, piers: number[], name: {x: number, y: number}|null
 * }} OutsidePlan  wall: the upper edge of it. piers: the left edges of what holds it up. name: where one is scratched into the stone
 *   tower: where the wall goes up higher, when the light falls above its edge
 */

const TOP = 31;
const TOWER = 0.93; // half of it, as a part of the light
const PIER = { every: 96, width: 9 };
export const WINDOW = { width: 7, height: 13 };
const LIT = [true, false, false, true, false, true, false, false];

/**
 * @param {import('../../pixel/page.js').Page} page
 * @param {import('../beam/Beam.js').Oval|null} oval  where the light falls at first
 * @returns {OutsidePlan}
 */
export function planOutside(page, oval) {
  const { width, isWide, isSlim, foot, words, quiet, board, field } = page;
  const tower = oval && !board && oval.y - oval.up < TOP - 8 ? { x: oval.x - Math.round(oval.across * TOWER), right: oval.x + Math.round(oval.across * TOWER) } : null;
  const moon = moonOf(page, tower);
  const covered = [...words, ...(board ? [board] : []), ...(field ? [field] : []), ...(oval ? [boxOf(oval)] : []), ...buttonsOf()];
  const isFree = (area) => !covered.some((other) => area.right + 5 > other.x && area.x - 5 < other.right && area.bottom + 4 > other.y && area.y - 4 < other.bottom);
  const piers = [];
  for (let x = 20; x < width; x += PIER.every) if (!words.some((area) => x + PIER.width + 4 > area.x && x - 4 < area.right)) piers.push(x);

  const windows = [];
  const first = TOP + (isSlim && !field ? 4 : 13);
  for (let y = first; y + WINDOW.height < foot - (isSlim ? 0 : 6); y += 58) {
    for (let x = 20 + PIER.width + 40; x < width; x += PIER.every) windows.push({ x, y, isLit: LIT[(windows.length * 3 + 1) % LIT.length] });
  }
  const beside = oval ? oval.x + oval.across + 26 : 0;
  const hasName = oval && isWide && !board && !field && beside + NAME_SIZE.width + 8 < width;
  const name = hasName ? { x: beside, y: foot - 22 } : null;
  if (name) covered.push({ ...name, right: name.x + NAME_SIZE.width, bottom: name.y + NAME_SIZE.height });
  return {
    ...page, quiet, wall: TOP, moon, tower, piers, name,
    windows: windows.filter(({ x, y }) => isFree({ x, y, right: x + WINDOW.width, bottom: y + WINDOW.height })),
  };
}

/** Small and high up: right beside the tower, or in the widest gap between what stands at the top of the page. */
function moonOf({ width, isWide, quiet, search }, tower) {
  const account = width - 32;
  const x = tower ? Math.min((search?.x ?? account) - 14, tower.right + 15) : middleOfGap(quiet.filter((area) => area.bottom < TOP), search?.x ?? account);
  return { x, y: 14, radius: isWide ? 11 : 10 };
}

function middleOfGap(areas, end) {
  const sorted = [...areas].sort((one, other) => one.x - other.x);
  const gaps = sorted.map((area, nth) => ({ from: area.right, to: Math.min(end, sorted[nth + 1]?.x ?? end) }));
  const { from, to } = gaps.reduce((best, gap) => (gap.to - gap.from > best.to - best.from ? gap : best), { from: 0, to: 0 });
  return Math.round((from + to) / 2);
}

/** They stand before the wall, and a window that looks out behind them is only a mistake. */
function buttonsOf() {
  const buttons = document.querySelector('.Home__shortcuts')?.getBoundingClientRect();
  if (!buttons) return [];
  const y = (buttons.top + window.scrollY) / 2;
  return [{ x: buttons.left / 2, right: buttons.right / 2, y, bottom: y + buttons.height / 2 }];
}

const boxOf = ({ x, y, across, up }) => ({ x: x - across, right: x + across, y: y - up, bottom: y + up });
