import { outerWall } from '../../castle/light/walls/bricks.js';
import { embrasures } from '../outside/embrasures.js';
import { planOutside } from '../outside/plan.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { MoonLife } from './MoonLife.js';
import { ovalAt } from './places.js';

const BESIDE = 98; // so far from the links the middle of a room has to be, for the light around it
const nothing = () => new PixelSheet(1, 1);

/**
 * A place of the castle, seen from the outside: where the moon shines on the wall, the stone is like glass and the place
 * is behind it. Decorator: the place itself doesn't know.
 * @param {import('../../castle/places/places.js').Place} inside
 * @param {import('./Beam.js').Beam} beam  the same one for all of them
 * @returns {import('../../castle/places/places.js').Place}
 */
export const seenThrough = (inside, beam) => ({
  name: inside.name,
  plan: (page, company) => {
    if (page.isSlim && !page.field && !page.board) return { ...planOutside(page, null), room: null, oval: null };
    const room = planBesideLinks(inside, page, company);
    const oval = ovalAt(page, middleOf(room), room.high);
    return { ...planOutside(page, oval), room, oval };
  },
  paintFar: nothing, // the wall and the light on it move together, so both are drawn by MoonLife
  paintNear: nothing,
  live: (company) => new MoonLife(company, inside, beam),
  between: embrasures,
  wall: outerWall,
});

const middleOf = (room) => room.middle ?? room.moon.x;

/** A room stands right beside the links at the top. When that is too near for the light, it plans again with more of a distance. */
function planBesideLinks(inside, page, company) {
  const room = inside.plan(page, company);
  const missing = Math.max(0, ...page.quiet.map((area) => area.right)) + BESIDE - middleOf(room);
  if (!page.isWide || page.board || missing <= 0) return room;
  return inside.plan({ ...page, quiet: page.quiet.map((area) => ({ ...area, right: area.right + missing })) }, company);
}
