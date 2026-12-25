import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { STONE } from '../../colors.js';
import { STRIP } from '../../rooms/between.js';
import { lanternsOn } from './sleepingLanterns.js';

const BAR = 6; // from one to the next
const FIELD = 48; // from one pillar to the next
const WALL = 23; // where the low wall below the bars begins
const EDGES = ['#3a2d4d', '#39283f', '#3d2437', '#401f2e']; // the light on the iron, from the first row to the last
const [IRON, DARK] = ['#1a1221', '#08050b'].map(inkOf);

/**
 * Around the castle: the fence once more, on its low wall.
 * @type {import('../../rooms/between.js').Between}
 */
export const railing = { name: 'railing', paintStrip: paintRailing, sleepers: lanternsOn({ every: FIELD * 2, wall: WALL }) };

function paintRailing({ above, below, depth }) {
  const sheet = new PixelSheet(STRIP.width, STRIP.height);
  const [sky, room, edge] = [above, below, EDGES[depth]].map(inkOf);
  sheet.box(0, 0, sheet.width, sheet.height, sky);
  for (let x = 0; x < sheet.width; x++) {
    for (const y of [topAt(x) + 5, WALL - 4]) {
      sheet.put(x, y, edge);
      sheet.put(x, y + 1, IRON);
    }
    if (x % BAR === BAR >> 1) paintBar(sheet, x, topAt(x), edge);
  }
  paintLowWall(sheet, room);
  return sheet;
}

/** The bars are lower in the middle between two pillars. */
const topAt = (x) => 6 + Math.round(4 * Math.sin((Math.PI * (x % FIELD)) / FIELD));

/** With a narrow blade at its end, and nothing across it. */
function paintBar(sheet, x, top, edge) {
  sheet.box(x, top, 1, WALL - top, edge);
  sheet.box(x + 1, top + 4, 1, WALL - top - 4, DARK);
  sheet.box(x + 1, top + 1, 1, 2, edge);
}

/** It gets lost in the dark below. */
function paintLowWall(sheet, room) {
  const [stone, joint, rim] = [STONE.wall, STONE.joint, STONE.rim].map(inkOf);
  for (let x = 0; x < sheet.width; x++) {
    sheet.put(x, WALL, rim);
    for (let y = WALL + 1; y < sheet.height; y++) {
      const isJoint = y === WALL + 1 || x % 12 === 5;
      sheet.put(x, y, hasDot(x, y, (y - WALL - 1) / 6) ? room : isJoint ? joint : stone);
    }
  }
}
