import { randomFrom, wavesFrom } from '../../../pixel/chance.js';
import { inkOf, mix } from '../../../pixel/colors.js';
import { isInside } from '../../../pixel/page.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { FLAME, STONE } from '../../colors.js';
import { paintClock } from '../../drawing/clock.js';

const ROOF_SLOPE = 2.4;
const CLOCK = 5; // from its middle to its edge

/** The castle before the moon: rocks far away, then the towers. */
export function paintKeep(plan) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  paintRocks(sheet, plan);
  const random = randomFrom(6);
  [...plan.towers].sort((a, b) => a.height - b.height).reverse().forEach((tower) => paintTower(sheet, tower, plan, random));
  return sheet;
}

/** A jagged range that stays below the words. */
function paintRocks(sheet, { wall, quiet, isSlim }) {
  const [body, rim] = [STONE.far, mix(STONE.far, STONE.redRim, 0.4)].map(inkOf);
  const waves = [wavesFrom(41), wavesFrom(42)];
  const highest = isSlim ? 7 : 20;
  for (let x = 0; x < sheet.width; x++) {
    let y = wall - Math.round(3 + waves[0](x / 34) * highest + Math.abs(((x * 0.37 + waves[1](x / 12) * 9) % 6) - 3));
    while (y < wall && isInside(quiet, x, y, 3)) y++;
    sheet.box(x, y, 1, sheet.height - y, body);
    sheet.put(x, y, rim);
  }
}

function paintTower(sheet, { x, width, height, hasRoof, hasClock }, { wall, moon }, random) {
  const [body, brick, rim] = [STONE.keep, STONE.wall, STONE.rim].map(inkOf);
  const [redRim, darkRim] = [STONE.redRim, '#2c2139'].map(inkOf);
  const top = wall - height;
  const isLeftLit = moon.x < x + width / 2;
  sheet.box(x, top, width, sheet.height - top, body);
  for (let n = 0; n < (width * height) / 34; n++) sheet.box(x + 1 + Math.floor(random() * (width - 4)), top + 4 + Math.floor(random() * height), 3, 1, brick);
  sheet.box(x, top, 1, height, isLeftLit ? redRim : darkRim);
  sheet.box(x + width - 1, top, 1, height, isLeftLit ? darkRim : redRim);

  if (hasRoof) paintRoof(sheet, { x: x - 1, y: top, width: width + 2 }, { body, left: isLeftLit ? redRim : darkRim, right: isLeftLit ? darkRim : redRim });
  else paintBattlement(sheet, { x: x - 1, y: top, width: width + 2 }, { body, rim });
  paintWindows(sheet, { x, top, width, height }, random);
  if (hasClock) paintClock(sheet, x + (width >> 1), top + 6, CLOCK);
}

function paintRoof(sheet, { x, y, width }, inks) {
  const high = Math.round((width / 2) * ROOF_SLOPE);
  const middle = x + (width - 1) / 2;
  for (let j = 0; j <= high; j++) {
    const half = (width / 2) * (j / high) ** 1.25;
    const [left, right] = [Math.round(middle - half), Math.round(middle + half)];
    sheet.box(left, y - high + j, right - left + 1, 1, inks.body);
    sheet.put(right, y - high + j, inks.right);
    sheet.put(left, y - high + j, inks.left);
  }
  sheet.box(Math.round(middle), y - high - 4, 1, 4, inks.right);
}

function paintBattlement(sheet, { x, y, width }, { body, rim }) {
  sheet.box(x, y, width, 3, body);
  for (let i = 0; i < width; i += 5) {
    const wide = Math.min(3, width - i);
    sheet.box(x + i, y - 3, wide, 3, body);
    sheet.box(x + i, y - 3, wide, 1, rim);
  }
}

/** Somebody is still awake behind a few of them. */
function paintWindows(sheet, { x, top, width, height }, random) {
  const [light, warm, dark] = [FLAME.body, FLAME.edge, '#060409'].map(inkOf);
  const columns = width > 15 ? [0.3, 0.7] : [0.5];
  for (let y = top + 6; y < top + height - 6; y += 10) {
    for (const part of columns) {
      const isAwake = random() < 0.3;
      const left = Math.round(x + width * part) - 1;
      sheet.box(left, y, 2, 4, isAwake ? warm : dark);
      if (isAwake) sheet.box(left, y + 1, 1, 2, light);
    }
  }
}
