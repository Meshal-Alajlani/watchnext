import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { STONE } from '../../colors.js';
import { STRIP } from '../../rooms/between.js';
import { shadowBehind } from './shadowInWindow.js';

const PANE = { every: 64, half: 12, top: 4, sill: 20 };
const LEDGE = 24; // where the floor of the next room begins
const CLOTH = ['#22070e', '#4a1019', '#380b14', '#5a1420', '#22070e', '#4a1019']; // one small curtain, from its outer edge
const SKY = ['#1c0c1d', '#2a0f22', '#451728', '#5e1f2e']; // from the top of a window to its sill

/**
 * The hallway to his room: one window beside the other, and the red night outside.
 * @type {import('../../rooms/between.js').Between}
 */
export const hallway = { name: 'hallway', paintStrip: paintHallway, sleepers: shadowBehind(PANE) };

function paintHallway({ above, below, depth }) {
  const sheet = new PixelSheet(STRIP.width, STRIP.height);
  const [wall, room, line, rim, stone] = [above, below, ['#1f172a', '#1f1625', '#201420', '#20121a'][depth], STONE.rim, STONE.wall].map(inkOf);
  sheet.box(0, 0, sheet.width, sheet.height, wall);
  for (let x = 0; x < sheet.width; x += PANE.every) {
    for (const side of [-1, 1]) sheet.box(x + 32 + side * 21, 3, 1, LEDGE - 3, line); // the wood of the wall
    paintPane(sheet, x + PANE.every / 2, depth);
  }
  sheet.box(0, LEDGE, sheet.width, 3, stone);
  sheet.box(0, LEDGE, sheet.width, 1, rim);
  for (let x = 0; x < sheet.width; x++) if (hasDot(x, LEDGE + 3, 0.5)) sheet.put(x, LEDGE + 3, stone);
  sheet.box(0, LEDGE + 4, sheet.width, sheet.height - LEDGE - 4, room);
  return sheet;
}

function paintPane(sheet, middle, seed) {
  const { half, top, sill } = PANE;
  const sky = SKY.map(inkOf);
  const [frame, star, bar, rod] = [STONE.brick, '#8f7f9f', '#160a14', STONE.rim].map(inkOf);
  const random = randomFrom(middle * 7 + seed);
  sheet.box(middle - half - 1, top - 1, half * 2 + 3, sill - top + 2, frame);
  for (let y = top; y < sill; y++) {
    const at = ((y - top) / (sill - top)) * (sky.length - 1);
    for (let x = -half; x <= half; x++) sheet.put(middle + x, y, sky[Math.floor(at) + (hasDot(middle + x, y, at % 1) ? 1 : 0)]);
  }
  for (let n = 0; n < 3; n++) sheet.put(middle + Math.round((random() - 0.5) * half * 1.2), top + 2 + Math.floor(random() * 7), star);
  sheet.box(middle, top, 1, sill - top, bar);
  CLOTH.map(inkOf).forEach((ink, i) => {
    for (const x of [middle - half - 1 + i, middle + half + 1 - i]) sheet.box(x, top - 1, 1, sill - top + 2, ink);
  });
  sheet.box(middle - half - 3, top - 2, half * 2 + 7, 1, rod);
  sheet.box(middle - half - 2, sill + 1, half * 2 + 5, 1, frame);
}
