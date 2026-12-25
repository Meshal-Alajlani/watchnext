import { FLAME } from '../../../castle/colors.js';
import { shadesOf } from '../../../castle/drawing/light.js';
import { BOARDS, CLOTH, CLOTH_SHADE, GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';
import { halfAt, STEP } from './plan.js';

const RUNNER = 0.52; // of the width of a step
const RAIL = 11;
const BALUSTER = 4; // from one to the next
const TREAD = shadesOf(['#2a1a10', '#4f3219', '#8a5a2c']);
const [WAX, WAX_SHADE] = shadesOf([FLAME.wax, FLAME.waxShade]);

/** The great stair from the front: it gets wider towards whoever stands before it, and the red cloth comes down its middle. */
export function paintSteps(sheet, plan, light) {
  const { middle, landing, bottom } = plan;
  for (let y = landing; y < bottom + 3; y++) {
    const step = Math.floor((y - landing) / STEP);
    const part = (y - landing) % STEP;
    const half = Math.round(halfAt(plan, landing + step * STEP));
    const cloth = Math.round(half * RUNNER);
    for (let x = -half; x <= half; x++) {
      const across = Math.abs(x);
      const shade = light(middle + x, y);
      sheet.put(middle + x, y, inksOf(across, cloth, part)[shade]);
    }
  }
}

function inksOf(across, cloth, part) {
  if (across < cloth - 1) return part === 0 ? CLOTH : part === STEP - 1 ? CLOTH_SHADE : CLOTH_SHADE.with(2, CLOTH[1]);
  if (across <= cloth) return part === 0 ? GILT : GILT_SHADE;
  if (part === 0) return TREAD;
  return part === STEP - 1 ? GROOVE : part === 1 ? BOARDS : PANEL;
}

/** At both sides, from the landing down to the floor. */
export function paintRails(sheet, plan, light) {
  const { middle, landing, bottom, posts } = plan;
  for (const side of [-1, 1]) {
    let last = null;
    for (let y = landing; y <= bottom; y++) {
      const x = Math.round(middle + side * halfAt(plan, y));
      const top = y - RAIL;
      if (last !== null && x === last && y % BALUSTER) {
        sheet.put(x, top, GILT[light(x, top)]);
        continue;
      }
      last = x;
      if (y % BALUSTER < 2) sheet.box(x, top, 1, RAIL + 2, PANEL[light(x, top)]);
      sheet.box(x - 1, top, 3, 2, GILT_SHADE[light(x, top)]);
      sheet.box(x - 1, top, 3, 1, GILT[light(x, top)]);
    }
  }
  for (const post of posts) paintPost(sheet, plan, post, light);
}

function paintPost(sheet, { bottom, landing }, { x, y }, light) {
  const top = y + 6;
  const foot = Math.min(bottom + 3, Math.max(landing, top + RAIL + 3));
  const shade = light(x, top);
  sheet.box(x - 2, top, 5, foot - top, PANEL[shade]);
  sheet.box(x - 2, top, 1, foot - top, BOARDS[2]);
  sheet.box(x + 2, top, 1, foot - top, GROOVE[shade]);
  sheet.box(x - 3, top - 1, 7, 2, GILT_SHADE[shade]);
  sheet.box(x - 3, top - 1, 7, 1, GILT[shade]);
  sheet.box(x - 1, y, 3, 5, WAX);
  sheet.box(x + 1, y + 1, 1, 4, WAX_SHADE);
}
