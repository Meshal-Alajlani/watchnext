import { randomFrom } from '../pixel/chance.js';
import { WOOD } from './colors.js';

/**
 * A board seen from the front: a lit edge, grain, nails, and a dark underside. It is 4 + face pixels high.
 * @param {(color: string, x: number, y: number, width?: number, height?: number) => void} brush
 * @param {{face?: number, seed?: number, nails?: number}} [look]  nails: the distance between two. 0: none
 */
export function paintBoard(brush, x, y, width, { face = 5, seed = 7, nails = 64 } = {}) {
  const random = randomFrom(seed);
  const between = (from, to) => from + Math.floor(random() * (to - from));
  const under = y + 2 + face;
  brush(WOOD.top, x, y, width);
  brush(WOOD.edge, x, y + 1, width);
  brush(WOOD.body, x, y + 2, width, face);
  for (let at = between(6, 20); at < width - 8; at += between(22, 50)) brush(WOOD.edge, x + at, y, between(3, 8)); // worn spots
  for (let row = 0; row < face; row++) {
    for (let at = between(0, 24); at < width; ) {
      const length = Math.min(between(7, 30), width - at);
      brush(row === 0 || random() < 0.28 ? WOOD.lit : WOOD.grain, x + at, y + 2 + row, length);
      at += length + between(8, 34);
    }
  }
  brush(WOOD.deep, x, under, width);
  brush(WOOD.shade, x, under + 1, width);
  for (let at = 5; nails && at < width; at += nails) {
    brush(WOOD.shade, x + at, y + 3, 2, 2);
    brush(WOOD.top, x + at, y + 3);
  }
}
