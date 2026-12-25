import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { GILT, GROOVE, PANEL } from '../../colors.js';
import { paintGiltFrame } from '../../hall/frame.js';

const CANVAS = ['#120b09', '#1f130e', '#2f1e15'].map(inkOf);
const WIRE = inkOf('#8d7f72');

/** @typedef {{x: number, y: number, across: number, high: number, who: number}} Portrait  x: its middle. across: half of its width */

/** The frame and what is behind the person. The person looks around, so they are drawn by who lives here. */
export function paintPortrait(sheet, { x, y, across, high }, isTurned, light) {
  const area = { x: x - across, y, right: x + across + 1, bottom: y + high };
  if (isTurned) paintBack(sheet, area, light);
  else paintCanvas(sheet, area);
  if (!isTurned) paintGiltFrame(sheet, area, light, across > 14 ? 4 : 3);
  for (let i = 0; i < 7; i++) for (const side of [-1, 1]) sheet.put(x + side * i, y - (across > 14 ? 9 : 7) + Math.round(i * 0.6), GILT[1]);
}

/** Old paint: a little lighter around the head. */
function paintCanvas(sheet, { x, y, right, bottom }) {
  const [middle, center] = [(x + right) / 2, y + (bottom - y) * 0.4];
  for (let row = y; row < bottom; row++) {
    for (let column = x; column < right; column++) {
      const far = Math.hypot(column - middle, (row - center) * 0.8) / ((right - x) * 0.62);
      const step = far < 0.55 ? 2 : far < 1 ? 1 : 0;
      sheet.put(column, row, CANVAS[Math.max(0, step - (hasDot(column, row, far * 0.5) ? 1 : 0))]);
    }
  }
}

/** Its back: bare canvas on four strips of wood, and the wire it hangs on. */
function paintBack(sheet, { x, y, right, bottom }, light) {
  for (let row = y - 3; row < bottom + 3; row++) {
    for (let column = x - 3; column < right + 3; column++) {
      const inside = Math.min(column - x, right - 1 - column, row - y, bottom - 1 - row);
      const inks = inside < 1 ? PANEL : inside === 1 ? GROOVE : null;
      const shade = light(column, row);
      sheet.put(column, row, inks ? inks[Math.min(2, shade + 1)] : (column + row) & 1 ? CANVAS[2] : PANEL[Math.min(2, shade + 1)]);
    }
  }
  const middle = (x + right - 1) / 2;
  for (let column = x + 2; column < right - 2; column++) sheet.put(column, y + 7 + Math.round((1 - Math.abs(column - middle) / (middle - x)) * 3), WIRE);
}
