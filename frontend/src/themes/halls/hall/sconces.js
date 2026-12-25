import { FLAME } from '../../castle/colors.js';
import { drawFlame, drawHalo } from '../../castle/drawing/flame.js';
import { alongStrip, STRIP } from '../../castle/rooms/between.js';
import { hasDot } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';

const PART = 48; // of the wall, from one pillar to the next
const CORNICE = 3;
const RAIL = 22;
const WICK = 12;
const [GOLD, WOOD, LINE] = ['#7d5629', '#24160e', '#3d2816'];

/**
 * A hall between two floors: the carved wall once more, with candles that take the fire from the visitor's and keep it.
 * @type {import('../../castle/rooms/between.js').Between}
 */
export const sconces = {
  name: 'sconces',
  paintStrip,
  sleepers: {
    places: (width) => {
      const candles = [];
      for (let x = -(alongStrip(0, width) % (PART * 2)); x < width + 8; x += PART * 2) candles.push({ x, y: WICK });
      return candles;
    },
    draw: (pen, { x, y, isAwake }) => {
      if (isAwake) drawHalo(pen, x, y - 3, 13, ['#6b3f22', '#452a18']);
      dab(pen, FLAME.wax, x - 1, y, 3, 5);
      dab(pen, FLAME.waxShade, x + 1, y + 1, 1, 4);
      dab(pen, GOLD, x - 3, y + 5, 7);
      dab(pen, GOLD, x, y + 6, 1, 3);
      if (isAwake) drawFlame(pen, x, y, 0);
    },
    staysAwake: true,
  },
};

function paintStrip({ above, below, depth }) {
  const sheet = new PixelSheet(STRIP.width, STRIP.height);
  const dim = (color) => inkOf(mix(color, below, 0.2 + depth * 0.14)); // it gets darker on the way down
  const [wall, room, gold, wood, line] = [inkOf(above), inkOf(below), dim(GOLD), dim(WOOD), dim(LINE)];
  sheet.box(0, 0, sheet.width, sheet.height, wall);
  for (let x = 0; x < sheet.width; x += PART) {
    for (const seam of [x, x + sheet.width]) sheet.box(seam - 4, CORNICE, 9, RAIL - CORNICE, wood);
    for (const side of [x + 4, x + PART - 4]) sheet.box(side, CORNICE, 1, RAIL - CORNICE, line);
    paintFrame(sheet, { x: x + 10, y: CORNICE + 4, width: PART - 19, height: RAIL - CORNICE - 8 }, line);
  }
  sheet.box(0, 0, sheet.width, CORNICE, wood);
  sheet.box(0, CORNICE - 1, sheet.width, 1, gold);
  sheet.box(0, RAIL, sheet.width, 4, wood);
  sheet.box(0, RAIL, sheet.width, 1, gold);
  for (let y = RAIL + 3; y < sheet.height; y++) for (let x = 0; x < sheet.width; x++) if (hasDot(x, y, (y - RAIL - 2) / 5)) sheet.put(x, y, room);
  return sheet;
}

function paintFrame(sheet, { x, y, width, height }, ink) {
  for (const row of [y, y + height - 1]) sheet.box(x, row, width, 1, ink);
  for (const column of [x, x + width - 1]) sheet.box(column, y, 1, height, ink);
}
