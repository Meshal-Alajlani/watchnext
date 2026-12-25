import { even, iconsOf, PLAIN_ICONS, whole } from '../pixel/icons.js';
import { drawingOf } from '../pixel/letters.js';
import { DARK, LIGHT, PAPER, PLUM, RED, WOOD } from './colors.js';

const OWN = {
  home: even('.##### #..##. #..##. .##..# .#.... .#.### .#.#.. .#.#.. .#.### .#.... .#####'), // the shop, with its awning
  'home:on': even('.##### #..##. #..##. .##..# .##### .##... .##... .##... .##... .##### .#####'),
  tv: whole('...#...#... ....#.#.... ########### #.......#.# #.......### #.......#.# #.......### #.......#.# #.......### ########### ..#.....#..'),
  'tv:on': whole('...#...#... ....#.#.... ########### #.......#.# #.#####.### #.#####.#.# #.#####.### #.#####.#.# #.......### ########### ..#.....#..'),
  anime: even('..#..# .##.## ###### ###.## ##..#. #..... #.##.. #.##.. .#.... ..##.. ...###'),
  'anime:on': even('..#..# .##.## ###### ###### ###### ###### #..### #..### .##### ..#### ...###'),
};

export const ICONS = { ...PLAIN_ICONS, ...iconsOf(OWN) };

/** A tape in its case. */
export const LOGO = drawingOf(
  whole(`.kkkkkkkkkkkkk. khhhhhhhhhhhhhk khwwwwwwwwwwwmk khwrrrrrrrrrwmk khwwwwwwwwwwwmk khmmmmmmmmmmmmk khmkkkkkkkkkmmk
    khktlkkykktlkmk khktlkyyyklkkmk khktlkkykktlkmk khmkkkkkkkkkmmk khmmmmmmmmmmmmk kmmddddddddddmk .kkkkkkkkkkkkk.`),
  { k: DARK, h: WOOD.top, m: WOOD.edge, d: WOOD.body, w: LIGHT.core, r: RED.body, l: PAPER.light, t: PLUM.dust, y: LIGHT.body },
);
