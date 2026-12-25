import { DRACULA } from '../../../castle/dracula/size.js';
import { countShows } from '../../../castle/places/gate/showsOnPage.js';
import { CEILING } from '../../hall/plan.js';

/**
 * @typedef {import('../../hall/plan.js').HallPlan & {
 *   landing: number, bottom: number, sides: {top: number, bottom: number}, posts: {x: number, y: number, isLit: boolean}[],
 *   mirror: {x: number, top: number, bottom: number, half: number}, plate: {x: number, y: number}, dracula: {x: number, y: number}|null, high: number
 * }} StairPlan  landing: the upper end of the stair, bottom: the lower one. sides: how far it reaches to each side there.
 *   posts: the upper ends of those of the rail, each with a candle. dracula: the middle of his feet. null while he sleeps.
 *   high: so much has to be seen of it at least, by somebody who doesn't see all of it: him, and the plate over his head
 */

export const STEP = 4; // high
export const HALF = { wide: 60, narrow: DRACULA.right }; // on a phone, its right side is behind the edge of the screen
const SIDES = { wide: { top: 37, bottom: 60 }, narrow: { top: 34, bottom: 47 } };
const RAIL = 11; // how high it is over the steps
const ALONG = [0, 0.5, 1]; // where on the rail its posts are
const PLATE = 11; // high

/** @returns {StairPlan} */
export function planStair(hall, { hours }) {
  const { isWide, middle, wall, foot, buttons, lamps } = hall;
  const sides = isWide ? SIDES.wide : SIDES.narrow;
  const bottom = foot - 7;
  const landing = bottom - Math.floor((bottom - Math.min(wall - 12, CEILING + 44)) / STEP) * STEP;
  const shows = Math.max(1, countShows());
  const posts = ALONG.flatMap((part, i) =>
    [-1, 1].map((side, k) => ({
      x: Math.round(middle + side * (sides.bottom - (sides.bottom - sides.top) * part)),
      y: Math.round(bottom - (bottom - landing) * part) - RAIL - 7,
      isLit: i * 2 + k < shows,
    })),
  );
  return {
    ...hall, landing, bottom, sides, posts,
    mirror: { x: middle, top: hall.top, bottom: landing - PLATE - 1, half: isWide ? 17 : 14 },
    plate: { x: middle, y: landing - PLATE },
    dracula: hours.isUp ? { x: middle, y: isBehind(buttons, middle) ? buttons.y - 1 : bottom + 3 } : null,
    high: DRACULA.height + 48,
    lamps: [...lamps, ...posts.filter((post) => post.isLit).map(({ x, y }) => ({ x, y, reach: 64 }))],
  };
}

/** On a phone the buttons lie before the lower end of the stair. */
const isBehind = (buttons, middle) => buttons !== null && buttons.x < middle + DRACULA.right && buttons.right > middle - DRACULA.left;

/** How far the stair and its rail reach to each side at this height. */
export function halfAt({ sides, landing, bottom }, y) {
  const part = Math.max(0, Math.min(1, (y - landing) / (bottom - landing)));
  return sides.top + (sides.bottom - sides.top) * part;
}
