import { inkOf } from './colors.js';

/** Paints blocks of color on a PixelSheet, the way dab() does on a canvas: brush(color, x, y, width, height). */
export function brushOn(sheet) {
  const inks = new Map(); // color => its ink
  return (color, x, y, width = 1, height = 1) => {
    if (!inks.has(color)) inks.set(color, inkOf(color));
    sheet.box(Math.round(x), Math.round(y), Math.round(width), Math.round(height), inks.get(color));
  };
}

/** The same brush, but nothing gets outside of this area. */
export function brushInside({ x, y, width, height }, brush) {
  return (color, atX, atY, wide = 1, high = 1) => {
    const [left, top] = [Math.max(x, atX), Math.max(y, atY)];
    const [right, bottom] = [Math.min(x + width, atX + wide), Math.min(y + height, atY + high)];
    if (right > left && bottom > top) brush(color, left, top, right - left, bottom - top);
  };
}
