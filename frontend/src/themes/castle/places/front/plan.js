import { DRACULA, roomOf } from '../../dracula/size.js';
import { moonOver } from '../../scene/moon.js';

/**
 * Decides where everything in the scene goes, without drawing anything.
 * @typedef {{x: number, right: number, y: number}} Ledge  y: its upper edge
 * @typedef {import('../../../pixel/page.js').Page & {
 *   wall: number, moon: {x: number, y: number, radius: number}, ledge: Ledge|null, tower: Ledge|null,
 *   towers: {x: number, width: number, height: number, hasRoof: boolean, hasClock: boolean}[],
 *   dracula: import('../../dracula/size.js').Feet|null
 * }} Plan  wall: the upper edge of the wall in front. ledge: the flat stone he stands on. tower: the one the card hangs on. towers: those of the castle, far
 *   away. dracula: null while he sleeps, or where he has no room
 */

// The castle, from the left to the right: [where it begins, width, height as a part of what fits, has a roof, has the clock]
const CASTLE = [
  [0, 9, 0.6, true], [8, 22, 0.44, false], [27, 12, 0.8, true], [38, 34, 0.56, false], [58, 14, 1, true, true], [76, 26, 0.7, false],
  [100, 11, 0.84, true], [108, 40, 0.4, false], [146, 9, 0.6, true], [154, 74, 0.26, false], [226, 10, 0.44, true], [234, 90, 0.2, false],
];
const ROOF = 16; // room a roof needs
const LOWEST_CLOCK = 24; // a tower lower than this has none
const SMALL_CASTLE = [[0, 10, 0.55, true], [9, 16, 0.4, false], [19, 14, 0.9, true, true], [32, 26, 0.62, false]];

const LEDGE = { left: DRACULA.left + 5, right: DRACULA.right + 5, high: 6 }; // seen from his feet. high: how far over the wall
const FACE = 46; // so high over his feet is the middle of the moon behind him
const BIG_MOON = { wide: 46, narrow: 40 }; // over the card
const TOWER = { most: 16, least: 5 }; // so far it reaches beyond the card at each side

/** @returns {Plan} */
export function planFront(page, { hours }) {
  const wall = wallOf(page);
  const tower = page.board && towerBehind(page);
  const feet = page.isSlim ? null : tower ? feetOnTower(page) : feetOnWall(page, wall);
  const moon = moonOf(page, wall, feet);
  const hasRoom = feet && isFree(page, feet);
  return {
    ...page,
    wall,
    moon,
    tower,
    towers: towersOf(page, wall, moon),
    ledge: hasRoom ? { x: feet.x - LEDGE.left, right: feet.x + LEDGE.right, y: feet.y } : null,
    dracula: hasRoom && (tower || hours.isUp) ? feet : null,
  };
}

function wallOf({ foot, isSlim, board, buttons, words }) {
  if (isSlim) return foot - 9;
  if (board) return foot - 24;
  const under = Math.max(...words.map((area) => area.bottom));
  if (buttons?.y > under) return buttons.y - 5; // they stand before it
  return Math.min(under + 9, foot - 3);
}

function towerBehind({ board, width }) {
  const reach = Math.max(TOWER.least, Math.min(TOWER.most, board.x - 1, width - board.right - 1));
  return { x: board.x - reach, right: board.right + reach, y: board.y - LEDGE.high };
}

/** Over the middle of the card, or farther right where words are over it. */
function feetOnTower({ board, isWide }) {
  const last = board.right - DRACULA.right;
  const x = isWide ? Math.min(last, Math.max((board.x + board.right) >> 1, endOfChoices() + BIG_MOON.wide + 4)) : last;
  return { x, y: board.y - LEDGE.high };
}

/** On "Tonight" they stand over the card, at its left. */
function endOfChoices() {
  const choices = document.querySelector('.Tonight__choices button:last-child')?.getBoundingClientRect();
  return choices ? Math.ceil(choices.right / 2) : 0;
}

const feetOnWall = (page, wall) => ({ x: moonOver(page, wall).x, y: wall - LEDGE.high });

/** Nothing of him may lie behind words. */
function isFree({ words }, feet) {
  const him = roomOf(feet);
  return !words.some((area) => him.x < area.right && him.right > area.x && him.y < area.bottom && him.bottom > area.y);
}

/** Behind his face, wherever he stands. */
function moonOf(page, wall, feet) {
  const { width, isWide, isSlim, board } = page;
  if (isSlim) return { x: Math.round(width * (isWide ? 0.6 : 0.72)), y: wall - 12, radius: 13 };
  if (board) return { x: feet.x, y: feet.y - FACE, radius: isWide ? BIG_MOON.wide : BIG_MOON.narrow };
  const moon = moonOver(page, wall);
  return isFree(page, feet) ? { ...moon, y: feet.y - FACE } : moon;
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

/** Beside the moon, so it stays free behind him. Where the card hangs, it's at the other side. */
function castleFrom({ width, isWide, isSlim, board }, moon) {
  if (board) return isWide ? 24 : -8;
  if (isWide) return moon.x + (isSlim ? -8 : 26);
  return width - 58;
}

/** A tower must not reach into words. */
function roomFor(x, width, quiet, wall) {
  const above = quiet.filter((area) => x < area.right + 4 && x + width > area.x - 4 && area.bottom < wall);
  return above.length ? wall - Math.max(...above.map((area) => area.bottom)) - 6 : 400;
}
