import { randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';

const TOP = 36; // below the links
const HEIGHTS = [9, 13, 9, 17, 11];
const WIDTHS = [22, 31, 26, 18, 36];
const [PAPER, PAPER_SHADE] = ['#c9ad7e', '#8f744e'].map(inkOf);
const OPEN = [0, 0.1, 0.34]; // of the drawers, by how much somebody searches

/** Drawers from one end of the wall to the other, none like the one beside it. While somebody searches, some of them are open. */
export function paintCabinet(sheet, { width, wall, globe, effort }, light) {
  const random = randomFrom(11);
  let y = TOP;
  for (let row = 0; y < wall - 4; row++) {
    const high = Math.min(HEIGHTS[row % HEIGHTS.length], wall - 1 - y);
    let x = -Math.floor(random() * 20);
    for (let i = row; x < width; i++) {
      const wide = WIDTHS[(i * 3 + row) % WIDTHS.length];
      const isBehind = Math.hypot(x + wide / 2 - globe.x, y + high / 2 - globe.y) < globe.radius + 12;
      const isOpen = random() < OPEN[effort] && !isBehind;
      if (high > 5) paintDrawer(sheet, { x, y, wide, high, isOpen }, light);
      x += wide + 1;
    }
    y += high + 1;
  }
  for (let x = 0; x < width; x++) sheet.box(x, TOP - 2, 1, 2, GILT_SHADE[light(x, TOP)]);
}

/** Open, it comes nearer: it's a little larger, lies lower, and a map looks out of it. */
function paintDrawer(sheet, { x, y, wide, high, isOpen }, light) {
  const down = isOpen ? 3 : 0;
  if (isOpen) {
    sheet.box(x, y, wide, high, GROOVE[0]);
    sheet.box(x + 4, y, wide - 9, 3, PAPER);
    sheet.box(x + 4, y + 2, wide - 9, 1, PAPER_SHADE);
  }
  for (let row = down; row < high + down; row++) {
    for (let column = 0; column < wide; column++) {
      const isEdge = row === down || column === 0;
      const isEnd = row === high + down - 1 || column === wide - 1;
      const shade = Math.min(2, light(x + column, y + row) + (isOpen ? 1 : 0));
      sheet.put(x + column, y + row, (isEnd ? GROOVE : PANEL)[isEdge ? Math.min(2, shade + 1) : shade]);
    }
  }
  const [middle, center] = [x + (wide >> 1), y + down + (high >> 1)];
  sheet.box(middle - 2, center, 5, 1, GILT[light(middle, center)]);
  sheet.box(middle - 1, center + 1, 3, 1, GILT_SHADE[light(middle, center)]);
}
