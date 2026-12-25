import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { slateAt } from '../../drawing/slates.js';
import { STRIP } from '../../rooms/between.js';
import { gargoylesOn } from './sleepingGargoyles.js';

const EAVES = 23;
const ROOFS = [{ left: 14, from: 22, to: 84, right: 92, top: 14 }, { left: 118, from: 124, to: 160, right: 166, top: 17 }];
const CHIMNEYS = [34, 152];
const CHIMNEY = 6; // how high
const CAPS = ['#4a3d61', '#493450', '#4c2b40', '#4d2331']; // from the first row to the last
const SLATES = ['#2a1e39', '#2b1d31', '#2c1b28', '#2c1920'];
const [BODY, UNDER] = ['#130c19', '#08050b'].map(inkOf);

/** Where the roof begins at x of the strip. */
function topAt(x) {
  const roof = ROOFS.find(({ left, right }) => x > left && x < right);
  if (!roof) return EAVES;
  const { left, from, to, right, top } = roof;
  const part = x < from ? (x - left) / (from - left) : x > to ? (right - x) / (right - to) : 1;
  return Math.round(EAVES - (EAVES - top) * part);
}

/**
 * On the roof: the next one, a floor lower.
 * @type {import('../../rooms/between.js').Between}
 */
export const rooftops = { name: 'rooftops', paintStrip: paintRooftops, sleepers: gargoylesOn(topAt, CHIMNEYS) };

function paintRooftops({ above, below, depth }) {
  const sheet = new PixelSheet(STRIP.width, STRIP.height);
  const [sky, room, cap, slate] = [above, below, CAPS[depth], SLATES[depth]].map(inkOf);
  sheet.box(0, 0, sheet.width, sheet.height, sky);
  for (let x = 0; x < sheet.width; x++) {
    const top = topAt(x);
    for (let y = top + 1; y < sheet.height; y++) {
      const isLost = hasDot(x, y, 1 - (sheet.height - y) / 8);
      sheet.put(x, y, isLost ? room : slateAt(x, y) === 'edge' ? slate : BODY);
    }
    sheet.put(x, top, cap);
  }
  CHIMNEYS.forEach((x) => paintChimney(sheet, x, topAt(x), { cap, slate }));
  return sheet;
}

function paintChimney(sheet, x, ridge, { cap, slate }) {
  sheet.box(x - 2, ridge - CHIMNEY, 5, CHIMNEY, BODY);
  sheet.box(x - 2, ridge - CHIMNEY, 1, CHIMNEY, cap);
  sheet.box(x + 2, ridge - CHIMNEY, 1, CHIMNEY, slate);
  sheet.box(x - 3, ridge - CHIMNEY - 1, 7, 1, cap);
  sheet.box(x - 3, ridge - CHIMNEY, 7, 1, UNDER);
}
