import { hasDot, randomFrom } from '../../pixel/chance.js';
import { isInside } from '../../pixel/page.js';
import { FLOORS } from '../colors.js';
import { shadesOf } from './light.js';

const STONES = shadesOf(['#1b1424', '#33222f', '#59372f']);
const LIGHTER = shadesOf(['#271d34', '#402a38', '#6d4536']);
const JOINTS = shadesOf(['#110c18', '#1d121b', '#38201f']);
const ROOM = shadesOf(FLOORS)[0];
const FADE = 10; // over so many rows a wall gets lost in the dark of the first room

/**
 * A wall of stones in the light of the lamps.
 * @param {import('../../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {{x: number, y: number, width: number, height: number}} area
 * @param {object} options
 * @param {(x: number, y: number) => number} options.light  see light.js
 * @param {{width: number, height: number}} [options.stone]
 * @param {import('../../pixel/page.js').Area[]} [options.quiet]  words: behind them the wall has no joints
 * @param {number|null} [options.foot]  where the page's own ground begins, when the wall ends there
 */
export function paintStones(sheet, { x: left, y: top, width, height }, { light, stone = { width: 11, height: 5 }, quiet = [], foot = null }) {
  const random = randomFrom(left * 31 + 21);
  const lighter = new Set(Array.from({ length: 130 }, () => Math.floor(random() * 800)));
  for (let y = top; y < top + height; y++) {
    const row = Math.floor((y - top) / stone.height);
    for (let x = left; x < left + width; x++) {
      const along = x - left + (row & 1 ? stone.width >> 1 : 0);
      const isJoint = (y - top) % stone.height === stone.height - 1 || along % stone.width === stone.width - 1;
      const isPlain = isInside(quiet, x, y, 3);
      const inks = isPlain ? STONES : isJoint ? JOINTS : lighter.has((row * 97 + Math.floor(along / stone.width) * 13) % 800) ? LIGHTER : STONES;
      const isLost = foot !== null && hasDot(x, y, 1 - (foot - y) / FADE);
      sheet.put(x, y, isLost ? ROOM : inks[light(x, y)]);
    }
  }
}
