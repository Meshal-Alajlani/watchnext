import { outerWall } from '../../castle/light/walls/bricks.js';
import { engraved } from '../../castle/rooms/crypt/plate.js';
import { hasDot } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { FLOORS, GLASS, WALL } from '../colors.js';

const MERLON = { width: 9, every: 15, high: 6 };
const PIER = 9;
const FADE = 10; // above the page's own ground
const [STONE, JOINT, LIGHT, RIM, SHADE] = [WALL.stone, WALL.joint, WALL.edge, WALL.rim, WALL.shade].map(inkOf);
const GROUND = inkOf(FLOORS[0]);

/** Scratched into the stone from the outside. From the inside it's read the other way around. */
export const NAME = 'ALUCARD';
export const NAME_SIZE = { width: engraved(NAME)[0].length, height: 5 };

/** The castle from the outside: a long wall of cold stone. The sky above it stays empty. */
export function paintOutside(plan) {
  const { width, foot, wall, tower, piers, windows, name } = plan;
  const sheet = new PixelSheet(width, foot);
  for (let y = wall; y < foot; y++) for (let x = 0; x < width; x++) sheet.put(x, y, stoneAt(x, y));
  paintBattlement(sheet, plan);
  if (tower) paintTower(sheet, tower, wall);
  piers.forEach((x) => paintPier(sheet, x, plan));
  windows.forEach((window) => paintSlit(sheet, window));
  if (name) {
    sheet.stamp(engraved(NAME), name.x + 1, name.y + 1, { '#': WALL.shade });
    sheet.stamp(engraved(NAME), name.x, name.y, { '#': WALL.letters });
  }
  for (let y = foot - FADE; y < foot; y++) for (let x = 0; x < width; x++) if (hasDot(x, y, 1 - (foot - y) / FADE)) sheet.put(x, y, GROUND);
  return sheet;
}

function stoneAt(x, y) {
  const part = outerWall(x, y);
  return part === 'joint' ? JOINT : part === 'edge' ? LIGHT : STONE;
}

function paintBattlement(sheet, { width, wall }) {
  for (let x = 0; x < width; x += MERLON.every) {
    sheet.box(x, wall - MERLON.high, MERLON.width, MERLON.high, STONE);
    sheet.box(x, wall - MERLON.high, MERLON.width, 1, RIM);
    sheet.box(x, wall - MERLON.high, 1, MERLON.high, LIGHT);
    sheet.box(x + MERLON.width, wall, MERLON.every - MERLON.width, 1, RIM);
  }
  sheet.box(0, wall + 3, width, 1, SHADE);
  sheet.box(0, wall + 4, width, 1, LIGHT);
}

/** It goes up beyond the edge of the window. */
function paintTower(sheet, { x: left, right }, wall) {
  for (let y = 0; y < wall + 5; y++) for (let x = left; x < right; x++) sheet.put(x, y, stoneAt(x, y));
  for (const x of [left, right - 1]) sheet.box(x, 0, 1, wall + 5, RIM);
  sheet.box(left + 1, 0, 2, wall + 5, LIGHT);
  sheet.box(right - 4, 0, 3, wall + 5, SHADE);
}

/** What holds the wall up. It gets wider at its foot. */
function paintPier(sheet, x, { wall, foot }) {
  for (let y = wall + 5; y < foot; y++) {
    const wide = PIER + (y > foot - 24 ? 2 : 0);
    sheet.box(x, y, wide, 1, y % 11 === 0 ? JOINT : LIGHT);
    sheet.put(x, y, RIM);
    sheet.box(x + wide, y, 2, 1, SHADE);
  }
}

/** A narrow window, with a flat stone above it. */
function paintSlit(sheet, { x, y, isLit }) {
  const [width, height] = [7, 13];
  const [bright, lit, dim, dark] = [GLASS.bright, GLASS.lit, GLASS.dim, GLASS.dark].map(inkOf);
  sheet.box(x - 2, y - 2, width + 4, 2, RIM);
  sheet.box(x - 1, y, width + 2, height, SHADE);
  sheet.box(x - 2, y + height, width + 4, 1, RIM);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const isLead = (i + j) % 6 === 0 || (i - j + 60) % 6 === 0;
      sheet.put(x + i, y + j, !isLit ? dark : isLead ? dim : j > 4 && i > 1 && i < 5 ? bright : lit);
    }
  }
}
