import { GILT, GILT_SHADE } from '../colors.js';

/**
 * A golden frame, as thick as `thick`, around this area.
 * @param {import('../../pixel/page.js').Area} area  right and bottom are the first pixels outside
 */
export function paintGiltFrame(sheet, { x, y, right, bottom }, light, thick = 3) {
  for (let i = 1; i <= thick; i++) {
    const inks = i === 1 || i === thick ? GILT : GILT_SHADE;
    for (let at = x - i; at < right + i; at++) {
      sheet.put(at, y - i, inks[light(at, y - i)]);
      sheet.put(at, bottom - 1 + i, GILT_SHADE[light(at, bottom)]);
    }
    for (let at = y - i; at < bottom + i; at++) {
      sheet.put(x - i, at, inks[light(x - i, at)]);
      sheet.put(right - 1 + i, at, inks[light(right, at)]);
    }
  }
  for (const [cornerX, cornerY] of [[x, y], [right - 1, y], [x, bottom - 1], [right - 1, bottom - 1]]) {
    const [outX, outY] = [cornerX === x ? -thick : thick, cornerY === y ? -thick : thick];
    sheet.box(cornerX + outX - 1, cornerY + outY - 1, 3, 3, GILT[light(cornerX, cornerY)]);
  }
}
