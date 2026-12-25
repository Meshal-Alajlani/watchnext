import { even, iconsOf, PLAIN_ICONS } from '../pixel/icons.js';
import { bothHalves, drawingOf, rowsOf } from '../pixel/letters.js';
import { BONE, MOON, STONE } from './colors.js';

const OWN = {
  home: even('#.##.# #.##.# ###### #..... ##.... .#..## .#..#. .#.... .#..## .#..#. .#..#. ##..#. ###.##'), // a tower
  'home:on': even('#.##.# #.##.# ###### ###### ###### .####. .###.. .##### .####. .###.. .###.. ####.. ####..'),
  tv: even('#..... ##.... ###### #..... #..... #..... #..... #..... ###### ..#... .##...'), // with the ears of a bat
  'tv:on': even('#..... ##.... ###### #..... #.#### #.#### #.#### #..... ###### ..#... .##...'),
  anime: even('..#### .##### ###### ##.### #...## #.#..# #.#... #..... .#.### .#.#.. ..#... ...###'), // somebody with fangs
  'anime:on': even('..#### .##### ###### ###### ###### ##.### ##.### ###### .##... .##.## ..#### ...###'),
  sparkles: bothHalves(rowsOf('....... #...... ##....# ###..## ####.## ####### ####### #.##### ...#.## .....## ......#'), 1), // a bat
};

export const ICONS = { ...PLAIN_ICONS, ...iconsOf(OWN) };

/** The red moon with a play sign, over the wall of the castle. */
export const LOGO = drawingOf(
  rowsOf(`....lllllll.... ..lllmmmmmmmm.. .llmmmmmmmmmmm. .lmmmwmmmmmmmm. lmmmmwwmmmmmmms lmmmmwwwwmmmmms mmmmmwwwwwwmmms
    mmmmmwwwwmmmmss mmmmmwwmmmmmmss .mmmmwmmmmmmss. rr.rrmrr.rr.rrr kk.kkkkk.kk.kkk kkkkkkkkkkkkkkk kkkkkkkkkkkkkkk kkkkkkkkkkkkkkk`),
  { l: MOON.light, m: MOON.body, s: MOON.edge, w: BONE, r: STONE.rim, k: '#2a2038' },
);
