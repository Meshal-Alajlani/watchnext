import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { engraved } from './plate.js';

const LID = 37; // how high it stands when it's open
/** depth: from its rim down to its feet */
export const COFFIN = { width: 106, depth: 16, above: LID + 1 };

const [SIDE, PLANK, EDGE, DARK, METAL, LID_TOP, LID_WOOD, GOLD] = ['#351920', '#2a131a', '#5b2c30', '#050204', '#a07a50', '#7a4640', '#482328', '#d8b98c'].map(inkOf);
const LINING = ['#22070e', '#380b14', '#4a1019', '#380b14'].map(inkOf); // across one of its folds

/**
 * The Count's coffin, seen from its side.
 * @param {number} openness  0: the lid lies on it, a little askew. 1: it stands up behind it
 * @param {string} words  what its plate says
 */
export function paintCoffin(openness, words) {
  const sheet = new PixelSheet(COFFIN.width, COFFIN.above + COFFIN.depth);
  if (openness > 0) paintOpenLid(sheet, Math.max(6, Math.round(LID * openness)));
  else paintClosedLid(sheet);
  paintCase(sheet);
  const plate = engraved(words);
  sheet.stamp(plate, (COFFIN.width - plate[0].length) >> 1, COFFIN.above + 4, { '#': '#d8b98c' });
  return sheet;
}

function paintCase(sheet) {
  const { width, depth, above } = COFFIN;
  for (const leg of [12, width - 17]) sheet.box(leg, above + depth - 2, 5, 2, DARK);
  for (let i = 0; i < width; i++) {
    const fromEnd = Math.min(i, width - 1 - i);
    for (let j = 0; j < depth - 2; j++) {
      if (fromEnd < 2 + Math.round(j * 0.45)) continue; // narrower towards the ground
      sheet.put(i, above + j, j === 0 ? EDGE : j === 7 ? PLANK : SIDE);
    }
  }
  for (const handle of [9, width - 14]) {
    sheet.box(handle, above + 4, 5, 1, METAL);
    for (const end of [handle, handle + 4]) sheet.box(end, above + 5, 1, 2, METAL);
  }
}

function paintClosedLid(sheet) {
  const { width, above } = COFFIN;
  const top = above - 7;
  for (let i = 0; i < width; i++) {
    const fromEnd = Math.min(i, width - 1 - i);
    const lift = Math.round((i / width) * 3); // it lies higher at the right
    const curve = Math.max(0, 5 - fromEnd); // its ends slope down
    if (fromEnd >= 2) sheet.box(i, top + 2, 1, 5, DARK);
    sheet.box(i, top - lift + curve, 1, 6 - curve, LID_WOOD);
    sheet.put(i, top - lift + curve, LID_TOP);
    sheet.put(i, top + 3 - lift + Math.min(2, curve), EDGE);
  }
}

/** From inside, with its red lining. */
function paintOpenLid(sheet, high) {
  const { width, above } = COFFIN;
  for (let j = 0; j < high; j++) {
    const inset = 3 + Math.max(0, 4 - j); // its upper corners are cut off
    const y = above - high + j;
    for (let i = inset; i < width - inset; i++) {
      const isFrame = j < 2 || i < inset + 3 || i >= width - inset - 3;
      const fold = LINING[Math.floor(i / 3) & 3];
      sheet.put(i, y, j === 0 ? LID_TOP : isFrame ? LID_WOOD : j > high - 4 ? DARK : fold);
    }
  }
  if (high > 12) for (let i = 14; i < width - 12; i += 12) sheet.put(i, above - high + 1, GOLD); // the nails in its frame
}
