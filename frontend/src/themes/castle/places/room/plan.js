import { DRACULA } from '../../dracula/size.js';
import { moonOver } from '../../scene/moon.js';

/**
 * @typedef {import('../places.js').Plan & {
 *   window: import('../../drawing/window.js').Window, lights: {from: number, to: number}[], curtain: {open: number, closed: number, reach: number, bottom: number},
 *   dracula: import('../../dracula/size.js').Feet|null, shadow: import('../../dracula/size.js').Feet|null, hearth: {x: number, y: number}|null,
 *   lamps: import('../../drawing/light.js').Lamp[], high: number
 * }} RoomPlan  wall: where it meets the floor. curtain: how wide one is, open and closed, and how far from the middle of the
 *   window its outer edge hangs. lights: the three parts of the window, from its middle. dracula: null while he sleeps.
 *   shadow: his, on the wall. null where it has no room. hearth: the middle of the fireplace. high: so much has to be seen
 *   of the room at least, by somebody who doesn't see all of it
 */

const HEARTH = 50; // wide
const ON_CARPET = 13; // so far before the window he stands
const BESIDE = 3; // his shadow and what is beside it

/** @returns {RoomPlan} */
export function planRoom(page, { hours }) {
  const { foot, isWide, isSlim, words } = page;
  const wall = isSlim ? foot - 8 : Math.max(...words.map((area) => area.bottom)) + 3;
  const moon = moonOver(page, wall);
  const half = moon.radius + (isWide ? 8 : 5);
  const window = { x: moon.x, top: 5, bottom: wall - 5, half };
  const open = isWide ? 22 : 13;
  const curtain = { open, closed: half + (isWide ? 13 : 7), reach: half + (isWide ? 13 : 7), bottom: wall + 3 };
  const left = window.x - curtain.reach;
  const right = window.x + curtain.reach;
  const wordsEnd = Math.max(0, ...words.map((area) => area.right));
  const hearth = !isSlim && isWide && left - wordsEnd > HEARTH + 12 ? { x: Math.round((left + wordsEnd) / 2) + 4, y: wall } : null;
  return {
    ...page,
    wall,
    moon,
    window,
    curtain,
    lights: lightsOf(window),
    dracula: isSlim || !hours.isUp ? null : { x: moon.x, y: Math.min(wall + ON_CARPET, floorEnd(page, moon.x)) },
    shadow: isSlim ? null : shadowOn(page, wall, right),
    hearth,
    lamps: hearth ? [{ x: hearth.x, y: wall - 6, reach: 84 }] : [],
    high: DRACULA.height + 24,
  };
}

/** The middle one is the widest. */
function lightsOf({ half }) {
  const inner = Math.round(half * 0.4);
  return [{ from: -half, to: -inner }, { from: -inner, to: inner }, { from: inner, to: half }];
}

/** On a phone the buttons lie on the carpet, so he stands behind them. */
function floorEnd({ foot, buttons }, x) {
  const isBehind = buttons && buttons.x < x + DRACULA.right && buttons.right > x - DRACULA.left;
  return isBehind ? buttons.y - 1 : foot - 6;
}

/** On the wall at the right of the window, up to the buttons that stand there or to the edge of the page. */
function shadowOn({ width, isWide, search }, wall, right) {
  if (!isWide) return null;
  const ends = [width, startOfButtons(), search && search.bottom > wall - DRACULA.height ? search.x : Infinity];
  const spare = Math.min(...ends) - right - DRACULA.left - DRACULA.right;
  return spare < BESIDE * 2 ? null : { x: right + DRACULA.left + Math.min(12, Math.round(spare / 2)), y: wall };
}

/** They stand on the floor of the room, at its right end. */
function startOfButtons() {
  const buttons = document.querySelector('.Home__shortcuts')?.getBoundingClientRect();
  return buttons ? Math.floor(buttons.left / 2) - 6 : Infinity;
}
