import { shadesOf } from './light.js';

const WOOD = shadesOf(['#1b1015', '#38211d', '#6b4224']);
const EDGE = shadesOf(['#33222c', '#63402d', '#b67d43']);

/** Every pixel of a box in one of these colors, by how bright it is there. */
export function shade(sheet, { x, y, width, height }, inks, light) {
  for (let j = y; j < y + height; j++) for (let i = x; i < x + width; i++) sheet.put(i, j, inks[light(i, j)]);
}

/** A board that lies: the light is on its upper edge. */
export function paintBoard(sheet, area, light) {
  shade(sheet, area, WOOD, light);
  shade(sheet, { ...area, height: 1 }, EDGE, light);
}

/** A board that stands: the light is on its left edge. */
export function paintPost(sheet, area, light) {
  shade(sheet, area, WOOD, light);
  shade(sheet, { ...area, width: 1 }, EDGE, light);
}
