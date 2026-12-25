import { bothHalves, drawingOf, mirrored, rowsOf } from './letters.js';

// The icons that look the same in every pixel theme. A theme adds its own, or replaces some.

export const whole = (text) => rowsOf(text);
/** An icon from its left half: the middle column belongs to both. */
export const even = (text) => bothHalves(rowsOf(text), 1);

const thumb = whole('.....## ....#.# ....#.# ...#..#### ####......# #.#.......# #.#......# #.#......# #.#......# #.##....# ###.####');
const thumbOn = whole('.....## ....### ....### ...####### ##.######## ##.######## ##.####### ##.####### ##.####### ##.###### ##..####');
const right = whole('##... .##.. ..##. ...## ..##. .##.. ##...');

const ROWS = {
  search: whole('..##### .##...## ##.....## #.......# #.......# #.......# ##.....## .##...## ..####### .......### ........###'),
  bookmark: even('##### ##... #.... #.... #.... #.... #...# #..#. #.#.. ##... #....'),
  'bookmark:on': even('##### ##### ##### ##### ##### ##### ##### ####. ###.. ##... #....'),
  thumbUp: thumb,
  'thumbUp:on': thumbOn,
  thumbDown: [...thumb].reverse(),
  'thumbDown:on': [...thumbOn].reverse(),
  calendar: whole(
    '..#.....# ..#.....# ########### #.........# ########### #.........# #.#.#.#.#.# #.........# #.#.#.#...# #.........# ###########',
  ),
  chevronRight: right,
  chevronLeft: mirrored(right),
  chevronDown: even('##.. .##. ..## ...#'),
  more: whole('##.##.## ##.##.##'),
  close: even('##.. ###. .### ..## .### ###. ##..'),
  check: whole('.......## ......## ##...## .##.## ..### ...#'),
  sparkles: whole('....#...... ...###..... .#######... ...###...#. ....#...### ....#....#. .#......... ###........ .#.........'),
  star: even('...# ...# #### .### ..## .##. .#..'),
  skip: whole('##....## ###...## ####..## #####.## ####..## ###...## ##....##'),
  refresh: whole('...#####.#. ..##...###. .##.....##. .#....####. .#......... .#.......#. .#.......#. .##.....##. ..##...##.. ...#####...'),
  user: even('...## ..### ..### ..### ...## ..... .#### ##### ##### #####'),
  logout: whole('##### #......# #......## #..####### #..######## #..####### #......## #......# #####'),
  externalLink: whole('###.##### #......## #.....#.# #....#..# #...#...# #.......# #.......# #########'),
  eyeOff: whole('#........ .##.### ..##...## .#.##.#..# #..#.##...# .#..##.#.# ..##...## ....###.## ..........#'),
  trash: even('...## ##### ..... .#### .#.#. .#.#. .#.#. .#.#. .#... .####'),
  alert: even('.....# ....#. ....#. ...#.# ...#.# ..#..# ..#... .#...# .#.... ######'),
  film: even('###### #.#... ###... #.#... ###### #.#... ###... #.#... ######'),
  shield: even('....# .#### #.... #.... #.... #.... .#... ..#.. ...#. ....#'),
  plus: even('..## ..## #### #### #### ..## ..##'),
};

/** @param {Object<string, string[]>} rows  name => its rows */
export const iconsOf = (rows) => Object.fromEntries(Object.entries(rows).map(([name, icon]) => [name, drawingOf(icon)]));

export const PLAIN_ICONS = iconsOf(ROWS);
