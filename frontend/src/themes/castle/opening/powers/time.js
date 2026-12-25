// For what changes with time.

/** How far something is, 0 to 1, that lasts from one moment to another. */
export const partOf = (ms, [start, end]) => Math.max(0, Math.min(1, (ms - start) / (end - start)));

/** Between two numbers. part: 0 is the first one, 1 the second. */
export const blend = (first, second, part) => first + (second - first) * part;

/** Between two places. */
export const blendRects = (a, b, part) => ({
  x: blend(a.x, b.x, part),
  y: blend(a.y, b.y, part),
  width: blend(a.width, b.width, part),
  height: blend(a.height, b.height, part),
});

export const slowEnd = (part) => 1 - (1 - part) ** 3;
export const slowStart = (part) => part ** 2;
export const slowBoth = (part) => (part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2);
