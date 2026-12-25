import { inkOf } from '../../pixel/colors.js';
import { FLAME, STONE } from '../colors.js';
import { paintClock } from './clock.js';

// The castle as it's seen from the places around it. Its clock tower is the tallest one from everywhere.

// [where it begins, width, height, has a roof]
const TOWERS = [
  [0, 5, 13, true], [4, 12, 9, false], [14, 6, 19, true], [19, 15, 12, false], [31, 9, 25, true], [39, 14, 14, false],
  [51, 5, 20, true], [55, 12, 8, false], [66, 5, 12, true],
];
export const FAR_CASTLE = { width: 71, height: 41 };
const CLOCK = { x: 35, up: 18, radius: 4 };
const WINDOWS = [[7, 5], [16, 12], [22, 7], [28, 8], [43, 9], [48, 6], [53, 13], [60, 4], [2, 8]]; // x, how high

/**
 * @param {import('../../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {{x: number, y: number}} place  its lower left corner
 * @param {{x: number}} moon  gives its edges the light
 */
export function paintFarCastle(sheet, { x, y }, moon) {
  const [body, red, dark, warm] = ['#0f0812', STONE.redRim, '#2c2139', FLAME.edge].map(inkOf);
  for (const [start, width, height, hasRoof] of TOWERS) {
    const [left, right] = moon.x < x + start + width / 2 ? [red, dark] : [dark, red];
    const top = y - height;
    sheet.box(x + start, top, width, height, body);
    sheet.box(x + start, top, 1, height, left);
    sheet.box(x + start + width - 1, top, 1, height, right);
    if (hasRoof) paintRoof(sheet, x + start - 1, top, width + 2, { body, left, right });
    else for (let i = 0; i < width; i += 3) sheet.box(x + start + i, top - 2, 2, 2, body);
  }
  for (const [at, up] of WINDOWS) sheet.box(x + at, y - up, 1, 2, warm);
  paintClock(sheet, x + CLOCK.x, y - CLOCK.up, CLOCK.radius);
}

function paintRoof(sheet, x, y, width, inks) {
  const high = Math.round(width * 1.25);
  const middle = x + (width - 1) / 2;
  for (let j = 0; j <= high; j++) {
    const half = (width / 2) * (j / high) ** 1.2;
    const [left, right] = [Math.round(middle - half), Math.round(middle + half)];
    sheet.box(left, y - high + j, right - left + 1, 1, inks.body);
    sheet.put(left, y - high + j, inks.left);
    sheet.put(right, y - high + j, inks.right);
  }
}
