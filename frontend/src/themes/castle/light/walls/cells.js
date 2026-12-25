import { randomFrom } from '../../../pixel/chance.js';

/**
 * An endless wall, cut into parts of this size. Each one is made up when the light first falls on it, and stays the same.
 * @template T
 * @param {{width: number, height: number}} size
 * @param {(random: () => number) => T} make
 * @returns {(x: number, y: number) => T}
 */
export function partsOf({ width, height }, make) {
  const made = new Map();
  return (x, y) => {
    const key = Math.floor(x / width) * 1000 + Math.floor(y / height);
    if (!made.has(key)) {
      const random = randomFrom(key * 7919 + 3);
      random(); // the first one is too much like the one of the part beside it
      made.set(key, make(random));
    }
    return made.get(key);
  };
}

/** Where x is in a part of this size, also left of the page. */
export const within = (x, size) => ((x % size) + size) % size;
