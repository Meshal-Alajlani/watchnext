import { hasDot } from '../../pixel/chance.js';
import { isInside } from '../../pixel/page.js';
import { FLAME } from '../../castle/colors.js';
import { shadesOf } from '../../castle/drawing/light.js';
import { BOARDS, GILT, GILT_SHADE, GROOVE, LINES, NONE, PANEL, WALL } from '../colors.js';
import { CEILING } from './plan.js';

const WAINSCOT = 12; // how high the wood reaches
const PILLAR = 7; // wide
const FRAME = 6; // from the edge of a part to its carved line
const FADE = 6;
const [WAX, WAX_SHADE] = shadesOf([FLAME.wax, FLAME.waxShade]);

/**
 * A wall inside the castle: the same carved part again and again, with a pillar between two of them. It's old, but
 * somebody takes care of it.
 * @param {import('../../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {import('./plan.js').HallPlan} plan
 * @param {(x: number, y: number) => number} light
 */
export function paintHall(sheet, plan, light) {
  const { width, foot, wall, quiet } = plan;
  for (let y = 0; y < wall; y++) {
    for (let x = 0; x < width; x++) sheet.put(x, y, inksOfWall(x, y, plan, isInside(quiet, x, y, 3))[light(x, y)]);
  }
  paintBoards(sheet, plan, light);
  if (foot > wall) for (let x = 0; x < width; x++) sheet.put(x, wall, GILT_SHADE[light(x, wall)]);
  for (const candle of plan.candles) paintBracket(sheet, candle);
}

function inksOfWall(x, y, { wall, bays, bay, isSlim }, isQuiet) {
  const up = wall - y;
  const ceiling = isSlim ? 0 : CEILING;
  if (up <= WAINSCOT && !isSlim) {
    if (up === WAINSCOT) return GILT_SHADE;
    return !isQuiet && (x - bays[0] + 1000 * 12) % 12 === 0 ? GROOVE : PANEL;
  }
  if (y < ceiling) return y === ceiling - 1 ? GILT_SHADE : y === ceiling - 2 ? PANEL : WALL;
  if (isQuiet) return WALL;
  const across = Math.abs((((x - bays[0]) % bay) + bay * 1.5) % bay - bay / 2); // from the middle of its part
  const toEdge = bay / 2 - across;
  if (toEdge <= PILLAR / 2) return toEdge > PILLAR / 2 - 1 ? LINES : PANEL;
  const [fromSide, fromTop, fromFloor] = [toEdge - PILLAR / 2, y - ceiling, up - WAINSCOT];
  const isCarved = Math.min(fromSide - FRAME, fromTop - FRAME + 1, fromFloor - FRAME + 1);
  return isCarved >= 0 && isCarved < 1 ? LINES : WALL;
}

/** The floor: long boards, and the candles shine in the wax on them. */
function paintBoards(sheet, { width, foot, wall }, light) {
  for (let y = wall; y < foot; y++) {
    const deep = (y - wall) / Math.max(1, foot - wall);
    for (let x = 0; x < width; x++) {
      const isLost = hasDot(x, y, 1 - (foot - y) / Math.min(FADE, foot - wall));
      const isSeam = (y - wall) % 4 === 3 || (x + ((y - wall) >> 2) * 37) % 74 === 0;
      const shine = Math.max(0, light(x, wall - 2 - (y - wall)) - (deep > 0.5 ? 1 : 0));
      sheet.put(x, y, isLost ? NONE : (isSeam ? GROOVE : BOARDS)[shine]);
    }
  }
}

/** A golden arm with a candle. Its flame moves, so whoever lives in the room draws it. */
function paintBracket(sheet, { x, y }) {
  sheet.box(x - 1, y, 3, 6, WAX);
  sheet.box(x + 1, y + 1, 1, 5, WAX_SHADE);
  sheet.box(x - 3, y + 6, 7, 1, GILT[2]);
  sheet.box(x - 1, y + 7, 3, 1, GILT[1]);
  sheet.box(x, y + 8, 1, 4, GILT[1]);
}
