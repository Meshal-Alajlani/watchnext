import { rowsOf } from '../../../pixel/letters.js';
import { within } from './cells.js';
import { withHidden } from './hidden.js';

// What prisoners left on the walls.
const SCRATCHES = [
  rowsOf('#.#.#.#...# #.#.#.#..#. #.#.#.#.#.. #.#.#.##... #.#.###.... #.###.#.... ###.#.#.... #.#.#.#....'),
  rowsOf('#.....#.....# ##...###...## .##.#####.##. ..#########.. ...#######... .....###..... ......#......'),
  rowsOf('...#####... .##.....##. #...###...# #..#####..# #...###...# .##.....##. ...#####...'),
  rowsOf('..#...#.. .#######. #..#.#..# #.......# .#.....#. ..#.#.#.. ...###...'),
  rowsOf('.###...... #...###### #.#.#..#.# #...#..#.# .###......'),
];

/** A wall of the castle, with bricks of this size. */
const bricksOf = ({ width, height }) =>
  withHidden(SCRATCHES, (x, y) => {
    const isOdd = Math.floor(y / height) & 1;
    const down = within(y, height);
    if (down === 0 || within(x + (isOdd ? width >> 1 : 0), width) === 0) return 'joint';
    return down === 1 ? 'edge' : 'stone';
  });

export const bricks = bricksOf({ width: 14, height: 7 });
/** The wall around the castle is made of bigger ones. */
export const outerWall = bricksOf({ width: 24, height: 11 });
