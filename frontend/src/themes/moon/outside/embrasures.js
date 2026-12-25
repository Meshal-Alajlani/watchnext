import { alongStrip, STRIP } from '../../castle/rooms/between.js';
import { hasDot } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { GLASS, WALL } from '../colors.js';

const TOP = 9; // of the wall
const MERLON = { width: 14, every: 24, high: 6 };
const EVERY = 96; // from one window to the next
const SLIT = { width: 13, height: 7, y: TOP + 6 };

/**
 * The next wall of the castle, behind the one before. Its windows are dark, until the visitor's light comes by: then
 * somebody inside lights a candle too, and looks out.
 * @type {import('../../castle/rooms/between.js').Between}
 */
export const embrasures = {
  name: 'embrasures',
  paintStrip,
  sleepers: {
    places: (width) => {
      const windows = [];
      for (let x = EVERY / 2 - (alongStrip(0, width) % EVERY); x < width + SLIT.width; x += EVERY) windows.push({ x, y: SLIT.y + 3 });
      return windows;
    },
    draw: drawWindow,
  },
};

function drawWindow(pen, { x, y, side, isAwake }) {
  const [left, top] = [x - (SLIT.width >> 1), y - (SLIT.height >> 1)];
  dab(pen, WALL.rim, left - 2, top - 2, SLIT.width + 4);
  dab(pen, WALL.shade, left - 1, top - 1, SLIT.width + 2, SLIT.height + 2);
  dab(pen, isAwake ? GLASS.lit : GLASS.dark, left, top, SLIT.width, SLIT.height);
  if (!isAwake) return;
  dab(pen, GLASS.bright, left + 3, top + 1, SLIT.width - 6, SLIT.height - 2);
  const head = x + side * 2;
  dab(pen, '#0a0609', head - 2, top + 1, 5, 4);
  dab(pen, '#0a0609', head - 4, top + 5, 9, 2);
  for (const eye of [-1, 1]) dab(pen, '#ff4a45', head + eye, top + 3);
}

function paintStrip({ above, below, depth }) {
  const sheet = new PixelSheet(STRIP.width, STRIP.height);
  const dim = (color) => inkOf(mix(color, below, 0.12 + depth * 0.14));
  const [sky, room, stone, joint, edge, rim] = [inkOf(above), inkOf(below), ...[WALL.stone, WALL.joint, WALL.edge, WALL.rim].map(dim)];
  sheet.box(0, 0, sheet.width, sheet.height, sky);
  for (let x = 0; x < sheet.width; x++) {
    const isMerlon = x % MERLON.every < MERLON.width;
    const top = TOP - (isMerlon ? MERLON.high : 0);
    for (let y = top; y < sheet.height; y++) {
      const row = Math.floor((y - TOP) / 7);
      const isJoint = y > TOP && ((y - TOP) % 7 === 0 || (x + (row & 1) * 12) % 24 === 0);
      const ink = y === top ? rim : y === top + 1 ? edge : isJoint ? joint : stone;
      sheet.put(x, y, hasDot(x, y, (y - 21) / 8) ? room : ink);
    }
  }
  return sheet;
}
