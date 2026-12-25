import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { FLAME, FLOORS, STONE } from '../../colors.js';

export const CRYPT = { height: 78, ground: 70 }; // the height is also in styles/rooms.css
export const CANDLES = [[-73, 13], [-65, 8], [-81, 6], [67, 10], [75, 15], [83, 7]]; // from the middle, and how high
const ARCH = 96; // from one pillar to the next

/** The crypt without what moves in it. */
export function paintCrypt(width, middle) {
  const { height, ground } = CRYPT;
  const sheet = new PixelSheet(width, height);
  const [room, stone, light, rim, red] = [FLOORS.at(-1), STONE.wall, STONE.brick, STONE.rim, STONE.redRim].map(inkOf);
  sheet.box(0, 0, width, height, room);
  paintArches(sheet, middle, { stone, light, red });
  for (const [x, high] of CANDLES) paintGlow(sheet, middle + x, ground - high);
  sheet.box(0, ground, width, height - ground, stone);
  sheet.box(0, ground, width, 1, rim);
  for (let x = middle % 15; x < width; x += 15) sheet.box(x, ground + 1, 1, height - ground, room);
  for (const [x, high] of CANDLES) paintCandle(sheet, middle + x, ground - high, high);
  return sheet;
}

/** Pillars and round arches along the back wall. */
function paintArches(sheet, middle, { stone, light, red }) {
  for (let x = 0; x < sheet.width; x++) {
    const across = Math.abs(((((x - middle) % ARCH) + ARCH * 1.5) % ARCH) / ARCH - 0.5) * 2; // 0 in the middle of an arch
    const isPillar = across > 0.86;
    const depth = isPillar ? CRYPT.ground : Math.round(10 + 26 * (1 - Math.sqrt(1 - (across / 0.86) ** 2)));
    sheet.box(x, 0, 1, depth, stone);
    if (!isPillar) sheet.put(x, depth, red);
    else if (across < 0.885) sheet.box(x, depth - 34, 1, 34, light);
  }
  sheet.box(0, 0, sheet.width, 1, inkOf(STONE.rim));
}

function paintGlow(sheet, x, y) {
  const [near, far] = ['#2c1518', '#1b0c10'].map(inkOf);
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      const distance = Math.hypot(dx, dy);
      if (distance < 7 && hasDot(x + dx, y + dy, 1.2 - distance / 9)) sheet.put(x + dx, y + dy, near);
      else if (distance < 16 && hasDot(x + dx, y + dy, 1 - distance / 17) && sheet.pixels[(y + dy) * sheet.width + x + dx] !== near) sheet.put(x + dx, y + dy, far);
    }
  }
}

function paintCandle(sheet, x, y, high) {
  sheet.box(x - 1, y, 3, high, inkOf(FLAME.wax));
  sheet.box(x + 1, y + 1, 1, high - 1, inkOf(FLAME.waxShade));
  sheet.box(x - 2, CRYPT.ground - 1, 5, 1, inkOf(FLAME.waxShade));
}
