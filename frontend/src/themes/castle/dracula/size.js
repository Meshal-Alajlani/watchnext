/**
 * How big he is while he only stands there, seen from the middle of his feet. He is always shown at this size: when a place
 * is too small for him, the place has to change. body: half of him without his cape.
 */
export const DRACULA = { height: 80, left: 34, right: 44, body: 18 };

/** @typedef {{x: number, y: number}} Feet  the middle of his feet, on the floor */

/** Everything he covers, with his cape. @param {Feet} feet  @returns {import('../../pixel/page.js').Area} */
export const roomOf = ({ x, y }) => ({ x: x - DRACULA.left, y: y - DRACULA.height, right: x + DRACULA.right, bottom: y });

/** Where he can be touched: on himself, not on his cape. @param {Feet} feet  @returns {import('../../pixel/page.js').Area} */
export const bodyAt = ({ x, y }) => ({ x: x - DRACULA.body, y: y - DRACULA.height, right: x + DRACULA.body, bottom: y });
