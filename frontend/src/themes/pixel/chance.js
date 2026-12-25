// Chance that comes out the same every time, so a scene looks the same on every visit.

const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** Returns a function that gives a new number between 0 and 1 on every call. */
export function randomFrom(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Returns a function of a place along a line, whose value goes smoothly up and down between 0 and 1. */
export function wavesFrom(seed) {
  const heights = Array.from({ length: 128 }, randomFrom(seed));
  return (at) => {
    const from = Math.floor(at);
    const part = at - from;
    const eased = part * part * (3 - 2 * part);
    return heights[from & 127] * (1 - eased) + heights[(from + 1) & 127] * eased;
  };
}

/** Mixing two colors with dots: is there a dot at this pixel? amount: 0 none, 1 everywhere. */
export const hasDot = (x, y, amount) => DOTS[(y & 3) * 4 + (x & 3)] < amount * 16;

/** When the dot at this pixel comes, 0 to 1: with a growing amount one after the other appears. The same dots as above. */
export const dotAt = (x, y) => (DOTS[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
