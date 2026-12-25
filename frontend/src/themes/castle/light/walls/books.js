import { rowsOf } from '../../../pixel/letters.js';
import { partsOf, within } from './cells.js';
import { withHidden } from './hidden.js';

// Somebody between the books, a key, and a bat.
const HIDDEN = [
  rowsOf('##.......## ####...#### .###...###.'),
  rowsOf('.###...... #...###### #.#.#..#.# #...#..#.# .###......'),
  rowsOf('#.....#.....# ##...###...## .##.#####.##. ..#########.. ...#######... .....###..... ......#......'),
];
const SHELF = { width: 48, height: 22 };
const BOARD = 2;

/** One part of a shelf: how high the book is in each column, 0 between two of them. */
const booksAt = partsOf(SHELF, (random) => {
  const columns = [];
  while (columns.length < SHELF.width) {
    const [wide, high] = [3 + Math.floor(random() * 3), random() < 0.07 ? 0 : 11 + Math.floor(random() * 7)]; // 0: somebody took it
    columns.push(...Array(wide).fill(high), 0);
  }
  return columns;
});

/** The library goes on behind everything. */
export const books = withHidden(HIDDEN, (x, y) => {
  const down = within(y, SHELF.height);
  if (down < BOARD) return down === 0 ? 'edge' : 'stone';
  const high = booksAt(x, y)[within(x, SHELF.width)];
  const fromTop = down - (SHELF.height - high);
  if (high === 0 || fromTop < 0) return 'joint';
  return fromTop === 0 || fromTop === 3 ? 'edge' : 'stone';
});
