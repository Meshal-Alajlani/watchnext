import { rowsOf } from '../../../pixel/letters.js';
import { within } from './cells.js';
import { withHidden } from './hidden.js';

// Good years, in chalk: the Count was born, he fell, and somebody wrote it all down.
const EMPTY = '-'.repeat(19);
const onBoard = (rows) => [EMPTY, EMPTY, ...rows.map((row) => `--${row.replaceAll('.', '-')}--`), EMPTY, EMPTY];
const YEARS = [
  rowsOf('.#..#.#.###..#. ##..#.#...#.##. .#..###..##..#. .#....#...#..#. ###...#.###.###'),
  rowsOf('.#..#.#.###.### ##..#.#...#.#.. .#..###..#..### .#....#..#..#.# ###...#..#..###'),
  rowsOf('.#..###.###.### ##..#.#.#.#...# .#..###.###..#. .#..#.#...#..#. ###.###.###..#.'),
].map(onBoard);
const BOTTLE = { width: 14, height: 12 };
const [MIDDLE, OUTSIDE, INSIDE] = [6, 5.4, 1.8];

/** Bottles, one above the other, seen from below. */
export const bottles = withHidden(YEARS, (x, y) => {
  const isOdd = Math.floor(y / BOTTLE.height) & 1;
  const down = within(y, BOTTLE.height) - MIDDLE;
  const fromMiddle = Math.hypot(within(x + (isOdd ? BOTTLE.width >> 1 : 0), BOTTLE.width) - MIDDLE, down);
  if (fromMiddle > OUTSIDE) return 'joint';
  if (fromMiddle > OUTSIDE - 1.2) return down < -1 ? 'edge' : 'stone';
  return fromMiddle < INSIDE ? 'edge' : 'stone';
});
