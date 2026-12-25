import { GILT, GILT_SHADE, PANEL } from '../../colors.js';

/** What holds the globe: a golden ring around it, a turned leg, and three feet. */
export function paintStand(sheet, { globe: { x, y, radius }, wall }, light) {
  const ring = radius + 4;
  for (let turn = -0.42; turn < Math.PI * 1.05; turn += 0.5 / ring) {
    const [column, row] = [Math.round(x + Math.cos(turn) * ring), Math.round(y + Math.sin(turn) * ring)];
    sheet.box(column, row, 2, 2, GILT_SHADE[light(column, row)]);
    sheet.put(column, row, GILT[light(column, row)]);
  }
  const top = y + ring;
  for (let row = top; row < wall; row++) {
    const half = row === top + 3 ? 4 : 2;
    sheet.box(x - half, row, half * 2 + 1, 1, PANEL[2]);
    sheet.put(x - half, row, GILT[1]);
  }
  for (let i = 0; i <= 13; i++) {
    const row = wall - 5 + Math.round((i / 13) ** 2 * 5);
    for (const side of [-1, 1]) sheet.box(x + side * i, row, 1, 3, (i > 10 ? GILT : PANEL)[2]);
  }
}
