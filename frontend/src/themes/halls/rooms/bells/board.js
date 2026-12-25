import { GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';

const HIGH = 9;
const PLATE = 6;

/** The long board the bells hang from, with a small golden plate for each of them. */
export function paintBoard(sheet, { board: { x, right, y }, row }, light) {
  for (let at = x; at < right; at++) {
    for (let down = 0; down < HIGH; down++) {
      const inks = down === 0 || at === x || at === right - 1 ? GILT_SHADE : down === HIGH - 1 ? GROOVE : PANEL;
      sheet.put(at, y + down, inks[Math.min(2, light(at, y + down) + (down < 3 ? 1 : 0))]);
    }
  }
  for (const { x: middle } of row) {
    sheet.box(middle - PLATE, y + 2, PLATE * 2 + 1, 4, GILT_SHADE[light(middle, y)]);
    sheet.box(middle - PLATE, y + 2, PLATE * 2 + 1, 1, GILT[light(middle, y)]);
  }
}
