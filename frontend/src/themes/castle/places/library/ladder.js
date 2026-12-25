import { shadesOf } from '../../drawing/light.js';

const WOOD = shadesOf(['#3a2833', '#74492f', '#c98d4c']);
const DARK = shadesOf(['#120a0f', '#2b1816', '#4f2f1d']);
const LEANS = 0.26; // to the right, for each row up
const WIDE = 9;

/** It leans at the shelves, for the books at the top. */
export function paintLadder(sheet, { x, top, bottom }, light) {
  for (let y = bottom; y >= top; y--) {
    const left = Math.round(x + (bottom - y) * LEANS);
    const shade = light(left, y);
    if ((bottom - y) % 6 === 4) {
      sheet.box(left, y, WIDE, 1, WOOD[shade]);
      sheet.box(left, y + 1, WIDE, 1, DARK[shade]);
    }
    for (const rail of [left, left + WIDE]) {
      sheet.put(rail, y, WOOD[shade]);
      sheet.put(rail + 1, y, DARK[shade]);
    }
  }
}
