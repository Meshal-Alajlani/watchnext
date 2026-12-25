import { randomFrom } from '../../pixel/chance.js';
import { COUNTER, DARK, FLOORS, WOOD } from '../colors.js';

const PANEL = 40;
const GAP = 4;
const LOWEST = 12; // a lower counter has no panels

/** The counter, seen from the front: a worn top, and panels with a groove. */
export function paintCounter(brush, { x = 0, y, width, height }) {
  const random = randomFrom(15);
  brush(WOOD.top, x, y, width);
  brush(WOOD.edge, x, y + 1, width);
  brush(WOOD.body, x, y + 2, width);
  brush(WOOD.shade, x, y + 3, width);
  brush(COUNTER.front, x, y + 4, width, height - 4);
  for (let at = 9; at < width; at += 24 + Math.floor(random() * 40)) brush(WOOD.edge, x + at, y, 3 + Math.floor(random() * 5));
  if (height >= LOWEST) for (let at = 6; at < width; at += PANEL + GAP) paintPanel(brush, x + at, y + 6, Math.min(PANEL, width - at), height - 9);
  brush(WOOD.shade, x, y + height - 2, width);
  brush(DARK, x, y + height - 1, width);
}

function paintPanel(brush, x, y, width, height) {
  brush(WOOD.shade, x, y, width, height);
  brush(COUNTER.edge, x + 1, y + 1, width - 1, height - 1);
  brush(COUNTER.panel, x + 1, y + 1, width - 2, height - 2);
}

/** Where the counter meets the floor. */
export function paintFoot(brush, { y, width }) {
  brush(DARK, 0, y, width, 1);
  brush('#0a0710', 0, y + 1, width, 1);
  brush(FLOORS[0], 0, y + 2, width, 2);
}
