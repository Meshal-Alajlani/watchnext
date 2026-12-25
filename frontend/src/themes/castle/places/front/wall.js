import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { FLOORS, STONE } from '../../colors.js';

const MERLON = { width: 8, gap: 5, height: 5 };
const BRICK = { width: 11, height: 5 };
const FADE = 10; // over so many rows the wall gets lost in the dark of the first room

/** The wall in front, over its whole width, with the battlement the Count walks on. */
export function paintWall({ width, foot, wall }) {
  const sheet = new PixelSheet(width, foot);
  const [stone, joint, light, rim, room] = [STONE.wall, STONE.joint, STONE.brick, STONE.rim, FLOORS[0]].map(inkOf);
  const random = randomFrom(21);
  const lightBricks = new Set(Array.from({ length: 160 }, () => Math.floor(random() * 900)));

  for (let x = 0; x < width; x++) {
    const isMerlon = (x + 3) % (MERLON.width + MERLON.gap) < MERLON.width;
    const top = isMerlon ? wall - MERLON.height : wall;
    sheet.put(x, top, rim);
    for (let y = top + 1; y < foot; y++) {
      const row = Math.floor((y - wall) / BRICK.height);
      const along = x + (row & 1 ? BRICK.width >> 1 : 0);
      const isJoint = (y - wall) % BRICK.height === 0 || along % BRICK.width === 0;
      const number = Math.abs(row * 97 + Math.floor(along / BRICK.width) * 13) % 900;
      const isLost = hasDot(x, y, 1 - (foot - y) / FADE);
      sheet.put(x, y, isLost ? room : y > wall + 1 && isJoint ? joint : lightBricks.has(number) && y > wall ? light : stone);
    }
  }
  return sheet;
}
