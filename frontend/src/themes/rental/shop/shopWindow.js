import { WOOD, DARK } from '../colors.js';

const FRAME = 3;
const PANE = 38; // about how wide one is

/** Where the glass is, inside the frame of a window. */
export const glassOf = ({ x, y, width, height }) => ({ x: x + FRAME, y: y + FRAME, width: width - 2 * FRAME, height: height - 2 * FRAME });

/** The frame of the shop window. Its glass is a hole in the wall: behind it lies the street, on a sheet of its own. */
export function paintWindow(sheet, brush, area) {
  const { x, y, width, height } = area;
  const glass = glassOf(area);
  brush(DARK, x - 1, y - 1, width + 2, height + 2);
  brush(WOOD.body, x, y, width, height);
  brush(WOOD.top, x, y, width);
  brush(WOOD.edge, x, y, 1, height);
  brush(WOOD.deep, x + width - 1, y, 1, height);
  brush(WOOD.shade, glass.x - 1, glass.y - 1, glass.width + 2, glass.height + 2);
  sheet.box(glass.x, glass.y, glass.width, glass.height, 0);

  const panes = Math.max(1, Math.round(width / PANE));
  for (let i = 1; i < panes; i++) {
    const bar = glass.x + Math.round((glass.width * i) / panes) - 1;
    [WOOD.shade, WOOD.edge, WOOD.deep].forEach((color, n) => brush(color, bar - 1 + n, glass.y, 1, glass.height));
  }
  brush(WOOD.top, x - 3, y + height, width + 6);
  brush(WOOD.body, x - 3, y + height + 1, width + 6, 2);
  brush(WOOD.shade, x - 2, y + height + 3, width + 4);
}
