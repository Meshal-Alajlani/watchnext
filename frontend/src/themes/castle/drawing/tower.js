/**
 * What a tower ends in: a pointed roof, or a battlement.
 * @param {import('../../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {{x: number, y: number, width: number}} area  y: where it stands on the tower
 * @param {{body: number, left: number, right: number}} inks
 */
export function paintPointedRoof(sheet, { x, y, width }, inks, slope = 2.4) {
  const high = Math.round((width / 2) * slope);
  const middle = x + (width - 1) / 2;
  for (let j = 0; j <= high; j++) {
    const half = (width / 2) * (j / high) ** 1.25;
    const [left, right] = [Math.round(middle - half), Math.round(middle + half)];
    sheet.box(left, y - high + j, right - left + 1, 1, inks.body);
    sheet.put(right, y - high + j, inks.right);
    sheet.put(left, y - high + j, inks.left);
  }
  sheet.box(Math.round(middle), y - high - 4, 1, 4, inks.right);
}

export function paintBattlement(sheet, { x, y, width }, { body, rim }) {
  sheet.box(x, y, width, 3, body);
  for (let i = 0; i < width; i += 5) {
    const wide = Math.min(3, width - i);
    sheet.box(x + i, y - 3, wide, 3, body);
    sheet.box(x + i, y - 3, wide, 1, rim);
  }
}
