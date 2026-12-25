import { rowsOf } from '../../../pixel/letters.js';
import { slateAt } from '../../drawing/slates.js';
import { withHidden } from './hidden.js';

// Something landed here: its claws, a bat, a crescent somebody has scratched, and the key of a door in the roof.
const FOUND = [
  rowsOf('#...#...#. #...#...#. ##..##..## .#...#...# .##..##..# ..#...#..# ..##..##.. ...#...#..'),
  rowsOf('#.....#.....# ##...###...## .##.#####.##. ..#########.. ...#######... .....###..... ......#......'),
  rowsOf('...####. ..###... .###.... .###.... .###.... ..###... ...####.'),
  rowsOf('.###...... #...###### #.#.#..#.# #...#..#.# .###......'),
];

/** The slates of the roof go on behind everything. */
export const slates = withHidden(FOUND, (x, y) => (slateAt(x, y) === 'edge' ? 'edge' : 'stone'));
