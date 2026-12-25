import { even, iconsOf, PLAIN_ICONS, whole } from '../pixel/icons.js';
import { drawingOf } from '../pixel/letters.js';
import { SUN } from './palettes.js';

// Drawn like signs along the road.
const OWN = {
  home: even('.....# ....## ...##. ..##.. .##... ##.... .#.... .#..## .#..#. .#..#. .#####'),
  'home:on': even('.....# ....## ...### ..#### .##### ###### .##### .###.. .###.. .###.. .###..'),
  tv: even('###### #..... #..... #..... #..... #..... ###### ..#... ..##.. ..#.## .##...'),
  'tv:on': even('###### #..... #.#### #.#### #.#### #..... ###### ..##.. ..#### ..##.. .###..'),
  anime: even('...### ..#### .##### ###.## ##...# #..#.. #..#.. .#.... .#..## ..##.. ....##'),
  'anime:on': even('...### ..#### .##### ###### ###### ###.## ###.## .##### .###.. ..#### ....##'),
  sparkles: whole('....# ....# ...### .####### ...### ....#...# ....#...# ......##### ........# ........#'),
};

export const ICONS = { ...PLAIN_ICONS, ...iconsOf(OWN) };

/** The big screen on its posts, with a play sign. */
export const LOGO = drawingOf(
  whole(`.kkkkkkkkkkkkk kyyyyyyyyyyyyyk kywwyyyyyyyyyyk kywyypyyyyyyyyk kyyyypppyyyyyyk kyyyypppppyyyyk kyyyypppyyyyyyk
    kyyyypyyyyyyyyk kyyyyyyyyyyyyyk .kkkkkkkkkkkkk ...ss.....ss ...ss.....ss .ggggggggggggg ggggggggggggggg GGGGGGGGGGGGGGG`),
  { k: '#b87a26', y: SUN, w: '#ffe9a6', p: '#231703', s: '#8391b5', g: '#4d9a72', G: '#24493f' },
);
