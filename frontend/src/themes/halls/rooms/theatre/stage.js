import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { CLOTH, CLOTH_SHADE, GILT, GILT_SHADE, PANEL } from '../../colors.js';

const PAPER = ['#e8b05c', '#cf8c3e', '#a5652c', '#74431f'].map(inkOf); // from the lamp behind it to its corners
const FOLD = 5;

/** A screen of paper with a lamp behind it, a red curtain at each side, and the wooden stage below. */
export function paintStage(sheet, { screen, curtain, middle, half, wall }, light) {
  const { x, y, right, bottom } = screen;
  const lamp = { x: (x + right) / 2, y: y + (bottom - y) * 0.45 };
  const reach = Math.hypot(right - x, bottom - y) / 2;
  for (let row = y; row < bottom; row++) {
    for (let column = x; column < right; column++) {
      const far = (Math.hypot(column - lamp.x, (row - lamp.y) * 1.3) / reach) * PAPER.length * 0.9;
      const step = Math.floor(far);
      sheet.put(column, row, PAPER[Math.min(PAPER.length - 1, step + (hasDot(column, row, far - step) ? 1 : 0))]);
    }
  }
  for (const side of [-1, 1]) paintCurtain(sheet, { edge: middle + side * half, side, curtain, top: y - 2, bottom: bottom + 2 }, light);
  paintPelmet(sheet, { left: middle - half, right: middle + half, y: y - 4 }, light);
  sheet.box(middle - half - 2, bottom, half * 2 + 5, wall - bottom + 3, PANEL[1]);
  for (let column = middle - half - 2; column <= middle + half + 2; column++) sheet.put(column, bottom, GILT[light(column, bottom)]);
}

/** Gathered in the middle by a golden cord. */
function paintCurtain(sheet, { edge, side, curtain, top, bottom }, light) {
  const cord = top + Math.round((bottom - top) * 0.62);
  for (let y = top; y < bottom; y++) {
    const isAbove = y < cord;
    const part = isAbove ? (cord - y) / (cord - top) : (y - cord) / (bottom - cord);
    const wide = Math.round(curtain * (0.55 + (isAbove ? 0.75 : 0.3) * part));
    for (let i = 0; i < wide; i++) {
      const x = edge - side * i;
      const inks = Math.floor((i / wide) * curtain) % FOLD < 2 ? CLOTH_SHADE : CLOTH;
      sheet.put(x, y, inks[Math.max(1, light(x, y))]);
    }
    if (y === cord || y === cord + 1) for (let i = 0; i < wide; i++) sheet.put(edge - side * i, y, GILT[1]);
  }
}

function paintPelmet(sheet, { left, right, y }, light) {
  for (let x = left - 2; x <= right + 2; x++) {
    const hangs = 5 + Math.round(3 * Math.abs(Math.sin(((x - left) / 11) * Math.PI)));
    for (let row = 0; row < hangs; row++) sheet.put(x, y + row, (row === 0 ? GILT : row === hangs - 1 ? GILT_SHADE : row < 3 ? CLOTH : CLOTH_SHADE)[Math.max(1, light(x, y))]);
  }
}
