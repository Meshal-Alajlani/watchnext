// Places on the stage. A poster's place is a rect in the screen's pixels, like the browser gives it. Points are in ours.

/** @typedef {{x: number, y: number}} Point */

/** @returns {Point} */
export const middleOf = ({ x, y, width, height }) => ({ x: (x + width / 2) / 2, y: (y + height / 2) / 2 });

/** How far it is from there to the farthest corner of the stage. */
export const farthest = ({ width, height }, { x, y }) => Math.hypot(Math.max(x, width / 2 - x), Math.max(y, height / 2 - y));

/** The angle between two directions, never more than half a turn. */
export function apart(a, b) {
  const angle = Math.abs(a - b) % (Math.PI * 2);
  return Math.min(angle, Math.PI * 2 - angle);
}
