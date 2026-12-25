// What lies between two rows of a page. Every place of the castle has its own, and it gets darker further down.

/** Its size is also in styles/rooms.css. It repeats sideways. */
export const STRIP = { width: 192, height: 30 };

/**
 * Strategy pattern: the rows know nothing about what lies between them.
 * @typedef {object} Between
 * @property {string} name  its pictures are the CSS variables --ct-<name>-1 to -4, see styles/rooms.css
 * @property {(floors: {above: string, below: string, depth: number}) => import('../../pixel/PixelSheet.js').PixelSheet} paintStrip
 *   as big as STRIP. above, below: the colors of the two rows. depth: 0 to 3
 * @property {import('./sleepers.js').Sleepers} sleepers  who lives there
 */

/** The strips of all of these as CSS variables. @param {Between[]} betweens @param {string[]} floors  see Dress in castle.js */
export function stripSigns(betweens, floors) {
  const strips = betweens.flatMap(({ name, paintStrip }) =>
    floors.slice(1).map((below, depth) => [`ct-${name}-${depth + 1}`, paintStrip({ above: floors[depth], below, depth }).toUrl()]),
  );
  return Object.fromEntries(strips);
}

/** Which part of the strip is at x. Its middle is in the middle of the page. */
export const alongStrip = (x, width) => (((x - Math.floor(width / 2) + STRIP.width / 2) % STRIP.width) + STRIP.width) % STRIP.width;
