/**
 * Makes what is already painted darker, where no lamp shines.
 * @param {import('../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {number} part  how much of the light is left: 0 to 1
 * @param {{x: number, y: number, width: number, height: number}} [area]  or else everything
 */
export function shade(sheet, part, { x, y, width, height } = { x: 0, y: 0, ...sheet }) {
  const darker = new Map(); // ink => what is left of it
  const [right, bottom] = [Math.min(sheet.width, x + width), Math.min(sheet.height, y + height)];
  for (let j = Math.max(0, y); j < bottom; j++) {
    for (let i = Math.max(0, x); i < right; i++) {
      const at = j * sheet.width + i;
      const ink = sheet.pixels[at];
      if (!ink) continue;
      if (!darker.has(ink)) darker.set(ink, shadeOf(ink, part));
      sheet.pixels[at] = darker.get(ink);
    }
  }
}

/** A little blue stays, so the dark is a night and not just grey. */
function shadeOf(ink, part) {
  const [red, green, blue] = [0, 8, 16].map((shift) => Math.round(((ink >> shift) & 255) * part));
  return ((255 << 24) | (Math.min(255, blue + 5) << 16) | (green << 8) | red) >>> 0;
}
