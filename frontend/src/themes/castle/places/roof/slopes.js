import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { FLOORS, STONE } from '../../colors.js';
import { slateAt } from '../../drawing/slates.js';
import { CHIMNEY } from './plan.js';

const [BODY, SLATE, MOONLIT, ROOM, CAP, LIT_CAP, UNDER] = ['#130c19', '#2b1f3b', '#5c2838', FLOORS[0], STONE.rim, '#a03b48', '#08050b'].map(inkOf);
const REACH = 74; // of the moon's light on the slates

/** The roofs in front: the one we stand on, and before it a few others that rise from it. */
export function paintSlates(sheet, { width, foot, wall, moon, slopes }) {
  for (let x = 0; x < width; x++) paintColumn(sheet, x, { top: wall, bottom: foot, moon, foot });
  for (const slope of slopes) {
    for (let x = Math.max(0, slope.left); x < Math.min(width, slope.right); x++) {
      const high = heightAt(slope, x);
      paintColumn(sheet, x, { top: wall - high, bottom: wall, moon, foot });
      sheet.put(x, wall, UNDER);
    }
    slope.chimneys.forEach((x) => paintChimney(sheet, x, wall - slope.high, moon));
  }
}

/** Bricks, and a wider stone on top. */
function paintChimney(sheet, x, ridge, moon) {
  const [left, right] = moon.x > x ? [CAP, LIT_CAP] : [LIT_CAP, CAP];
  sheet.box(x - 3, ridge - CHIMNEY + 2, 7, CHIMNEY, BODY);
  for (let y = ridge - CHIMNEY + 4; y < ridge; y += 3) sheet.box(x - 2, y, 5, 1, SLATE);
  sheet.box(x - 3, ridge - CHIMNEY + 2, 1, CHIMNEY - 1, left);
  sheet.box(x + 3, ridge - CHIMNEY + 2, 1, CHIMNEY - 1, right);
  sheet.box(x - 4, ridge - CHIMNEY, 9, 2, UNDER);
  sheet.box(x - 4, ridge - CHIMNEY, 9, 1, CAP);
}

/** How high a roof is at x. */
function heightAt({ left, from, to, right, high }, x) {
  if (x < from) return Math.round((high * (x - left)) / (from - left));
  return x < to ? high : Math.round((high * (right - x)) / (right - to));
}

function paintColumn(sheet, x, { top, bottom, moon, foot }) {
  const light = 1 - Math.abs(x - moon.x) / REACH;
  for (let y = top; y < bottom; y++) {
    const isLost = hasDot(x, y, 1 - (foot - y) / 7);
    const slate = slateAt(x, y) === 'edge' ? (hasDot(x, y, light) ? MOONLIT : SLATE) : BODY;
    sheet.put(x, y, isLost ? ROOM : slate);
  }
  sheet.put(x, top, hasDot(x, top, light * 1.6) ? LIT_CAP : CAP);
}
