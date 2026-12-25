import { moonOver } from '../../scene/moon.js';

/**
 * Decides where everything in the scene goes, without drawing anything.
 * @typedef {import('../../../pixel/page.js').Page & {
 *   wall: number, moon: {x: number, y: number, radius: number}, perches: {x: number, y: number}[],
 *   towers: {x: number, width: number, height: number, hasRoof: boolean, hasClock: boolean}[], count: 'far'|'near'|null
 * }} Plan  wall: the upper edge of the wall in front. perches: where the Count can stand. count: how he is seen
 */

// The castle, from the left to the right: [where it begins, width, height as a part of what fits, has a roof, has the clock]
const CASTLE = [
  [0, 9, 0.6, true], [8, 22, 0.44, false], [27, 12, 0.8, true], [38, 34, 0.56, false], [58, 14, 1, true, true], [76, 26, 0.7, false],
  [100, 11, 0.84, true], [108, 40, 0.4, false], [146, 9, 0.6, true], [154, 74, 0.26, false], [226, 10, 0.44, true], [234, 90, 0.2, false],
];
const ROOF = 16; // room a roof needs
const LOWEST_CLOCK = 24; // a tower lower than this has none
const SMALL_CASTLE = [[0, 10, 0.55, true], [9, 16, 0.4, false], [19, 14, 0.9, true, true], [32, 26, 0.62, false]];

/** @returns {Plan} */
export function planFront(page) {
  const wall = wallOf(page);
  const moon = moonOf(page, wall);
  const towers = towersOf(page, wall, moon);
  const count = page.isSlim ? null : page.board ? 'near' : 'far';
  return { ...page, wall, moon, towers, count, perches: count === 'far' ? perchesOf(page, wall, moon, towers) : [] };
}

function wallOf({ foot, isSlim, board, buttons, words }) {
  if (isSlim) return foot - 9;
  if (board) return foot - 24;
  const under = Math.max(...words.map((area) => area.bottom));
  if (buttons?.y > under) return buttons.y - 5; // they stand before it
  return Math.min(under + 9, foot - 3);
}

function moonOf(page, wall) {
  const { width, isWide, isSlim, board } = page;
  if (isSlim) return { x: Math.round(width * (isWide ? 0.6 : 0.72)), y: wall - 12, radius: 13 };
  if (board) return { x: isWide ? (board.x + board.right) >> 1 : board.right - 27, y: board.y - 8, radius: isWide ? 54 : 34 };
  return moonOver(page, wall);
}

function towersOf({ width, isWide, isSlim, board, quiet }, wall, moon) {
  const highest = Math.min(isSlim ? 20 : 70, wall - (isWide ? 26 : 34));
  const from = castleFrom({ width, isWide, isSlim, board }, moon);
  return (isWide ? CASTLE : SMALL_CASTLE).map(([start, towerWidth, high, hasRoof, hasClock = false]) => {
    const x = Math.round(from + start);
    const room = roomFor(x, towerWidth, quiet, wall);
    const height = Math.max(6, Math.min(Math.round(highest * high), room));
    return { x, width: towerWidth, height, hasRoof: hasRoof && room - height >= ROOF, hasClock: hasClock && height >= LOWEST_CLOCK };
  });
}

/** Before the right half of the moon. When the Count stands there himself, it's at the other side. */
function castleFrom({ width, isWide, isSlim, board }, moon) {
  if (board) return isWide ? 24 : -8;
  if (isWide) return moon.x + (isSlim ? -8 : 10);
  return width - 58;
}

/** A tower must not reach into words. */
function roomFor(x, width, quiet, wall) {
  const above = quiet.filter((area) => x < area.right + 4 && x + width > area.x - 4 && area.bottom < wall);
  return above.length ? wall - Math.max(...above.map((area) => area.bottom)) - 6 : 400;
}

/** Before the moon, on a tower without a roof, and at the other end of the wall. */
function perchesOf({ width, isWide, words, buttons }, wall, moon, towers) {
  const isFree = ({ x, y }) => !words.some((area) => x + 12 > area.x && x - 12 < area.right && y > area.y && y - 32 < area.bottom);
  const flat = towers.filter((tower) => !tower.hasRoof).map((tower) => ({ x: tower.x + (tower.width >> 1), y: wall - tower.height }));
  const onWall = [moon.x - (isWide ? 12 : 16), Math.round(width * 0.56), Math.round(width * 0.3)].map((x) => ({ x, y: wall - 3 }));
  return [onWall[0], ...(isWide ? flat : []), ...(buttons ? [] : onWall.slice(1))].filter(isFree);
}
