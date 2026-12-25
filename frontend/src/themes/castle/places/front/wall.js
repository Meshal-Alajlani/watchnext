import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { FLOORS, STONE } from '../../colors.js';

const MERLON = { width: 8, gap: 5, height: 5 };
const BRICK = { width: 11, height: 5 };
const FADE = 10; // over so many rows the wall gets lost in the dark of the first room
const [STONES, JOINT, LIGHT, RIM, ROOM, DEEP] = [STONE.wall, STONE.joint, STONE.brick, STONE.rim, FLOORS[0], '#08050c'].map(inkOf);

/**
 * The wall in front, over its whole width, with its battlement, the tower the card hangs on, and the flat stone he stands on.
 * @param {import('./plan.js').Plan} plan
 */
export function paintWall({ width, foot, wall, tower, ledge }) {
  const sheet = new PixelSheet(width, foot);
  const inkAt = bricksFrom(wall);
  paintBattlement(sheet, { x: 0, right: width - 1, y: wall }, inkAt);
  if (tower) paintTower(sheet, { ...tower, y: tower.y + 2 }, inkAt);
  if (ledge) paintLedge(sheet, ledge, tower ? 0 : wall - ledge.y);
  loseInDark(sheet);
  return sheet;
}

/** From one end to the other, and down to the ground. y: the upper edge between two merlons */
function paintBattlement(sheet, { x: from, right, y: edge }, inkAt) {
  for (let x = from; x <= right; x++) {
    const isMerlon = (x + 3) % (MERLON.width + MERLON.gap) < MERLON.width;
    const top = isMerlon ? edge - MERLON.height : edge;
    sheet.put(x, top, RIM);
    for (let y = top + 1; y < sheet.height; y++) sheet.put(x, y, inkAt(x, y));
  }
}

/** It stands before the wall, so its edges are lit and it throws a shadow to both sides. */
function paintTower(sheet, { x, right, y }, inkAt) {
  for (const side of [x - 2, x - 1, right + 1, right + 2]) sheet.box(side, y, 1, sheet.height - y, DEEP);
  paintBattlement(sheet, { x, right, y }, inkAt);
  for (const side of [x, right]) sheet.box(side, y, 1, sheet.height - y, RIM);
}

/** A slab that lies a little over its edges. high: the stones under it, down to the wall */
function paintLedge(sheet, { x, right, y }, high) {
  const wide = right - x + 1;
  if (high > 0) sheet.box(x + 2, y, wide - 4, high + 1, STONES);
  sheet.box(x, y, wide, 3, LIGHT);
  sheet.box(x, y, wide, 1, RIM);
  sheet.box(x + 1, y + 3, wide - 2, 1, DEEP);
}

/** The color of the stones at a place. The rows are counted from the wall's upper edge. */
function bricksFrom(wall) {
  const random = randomFrom(21);
  const lightBricks = new Set(Array.from({ length: 160 }, () => Math.floor(random() * 900)));
  return (x, y) => {
    const row = Math.floor((y - wall) / BRICK.height);
    const along = x + (row & 1 ? BRICK.width >> 1 : 0);
    if (y === wall + 1) return STONES;
    if ((((y - wall) % BRICK.height) + BRICK.height) % BRICK.height === 0 || along % BRICK.width === 0) return JOINT;
    return lightBricks.has(Math.abs(row * 97 + Math.floor(along / BRICK.width) * 13) % 900) ? LIGHT : STONES;
  };
}

function loseInDark(sheet) {
  for (let y = sheet.height - FADE; y < sheet.height; y++) {
    for (let x = 0; x < sheet.width; x++) if (hasDot(x, y, 1 - (sheet.height - y) / FADE)) sheet.put(x, y, ROOM);
  }
}
