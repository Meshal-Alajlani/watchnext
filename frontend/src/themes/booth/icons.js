import { even, iconsOf, PLAIN_ICONS, whole } from '../pixel/icons.js';
import { drawingOf } from '../pixel/letters.js';
import { BEAM, DARK } from './colors.js';

const OWN = {
  home: even('.....# ....## ...##. ..##.. .##... ##.... .#.... .#..## .#..#. .#..#. .#####'),
  'home:on': even('.....# ....## ...### ..#### .##### ###### .##### .###.. .###.. .###.. .###..'),
  tv: even('..#... ...#.. ....#. ###### #..... #..... #..... #..... #..... ###### ..#...'),
  'tv:on': whole('..#.....#.. ...#...#... ....#.#.... ########### ##...###### ##.######## ##.######## ########### ########### ########### ..#.....#..'),
  anime: even('...### ..#### .##### .##.## ##...# #..#.. #..#.. #..... .#..## ..#... ...###'),
  'anime:on': even('...### ..#### .##### .#..#. ###### ###.## ###.## ###### .###.. ..#### ...###'),
};

export const ICONS = { ...PLAIN_ICONS, ...iconsOf(OWN) };

/** A lit screen above its stage, with the sign for "play". */
export const LOGO = drawingOf(
  whole(`.ccccccccccccc. ccccccccccccccc cccckkccccccccc cccckkkkccccccc cccckkkkkkccccc cccckkkkkkkkccc cccckkkkkkkkkcc cccckkkkkkkkccc
    cccckkkkkkccccc cccckkkkccccccc cccckkccccccccc ccccccccccccccc bbbbbbbbbbbbbbb ddddddddddddddd .ddddddddddddd.`),
  { c: BEAM.core, k: DARK, b: BEAM.body, d: BEAM.shade },
);
