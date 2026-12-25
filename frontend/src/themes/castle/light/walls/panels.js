import { rowsOf } from '../../../pixel/letters.js';
import { within } from './cells.js';
import { withHidden } from './hidden.js';

// What is carved into the wood: a bat, a wolf's head, a goblet, and the claws of somebody who wanted out.
const CARVED = [
  rowsOf('#.....#.....# ##...###...## .##.#####.##. ..#########.. ...#######... .....###..... ......#......'),
  rowsOf('#.......# ##.....## #########  #.##.##.# ######### .#######. ..#####.. ..#####.. ...###... ....#....'),
  rowsOf('#######  #.....# ####### .#####. ..###.. ...#... ...#... ...#... .#####.'),
  rowsOf('#...#...#. #...#...#. ##..##..## .#...#...# .##..##..# ..#...#..# ..##..##.. ...#...#..'),
];
const PANEL = { width: 34, height: 52 };

/** The wood on the walls inside: one panel beside the other, each in its frame. */
export const panels = withHidden(CARVED, (x, y) => {
  const [across, down] = [within(x, PANEL.width), within(y, PANEL.height)];
  const fromEdge = Math.min(across, down, PANEL.width - 1 - across, PANEL.height - 1 - down);
  if (fromEdge === 0) return 'joint';
  if (fromEdge === 5) return across === 5 || down === 5 ? 'edge' : 'joint';
  return 'stone';
});
