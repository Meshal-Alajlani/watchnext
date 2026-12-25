// Colors are written like '#f6c453'.

const partsOf = (color) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

/** Between two colors. part: 0 is the first one, 1 the second. */
export function mix(first, second, part) {
  const other = partsOf(second);
  const parts = partsOf(first).map((value, i) => Math.round(value * (1 - part) + other[i] * part));
  return `#${parts.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

/** The color as one number, the way a PixelSheet keeps it. */
export function inkOf(color) {
  const [red, green, blue] = partsOf(color);
  return ((255 << 24) | (blue << 16) | (green << 8) | red) >>> 0;
}
