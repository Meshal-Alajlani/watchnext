import { flippedSprite, rowsOf, spriteOf } from '../../../pixel/letters.js';
import { EYES } from '../../colors.js';
import { flyOff } from '../../moves/bats.js';
import { alongStrip } from '../../rooms/between.js';

// The small ones: 'r' has a little light from the sky.
const SITS = rowsOf(`
  .........r....
  ..r.....r#....
  ..r.r...r#r...
  .r###r.r##w...
  r####r.r#w#r..
  #e#####r#w##..
  .##.###w##w#..
  ....##w###w#r.
  ...###w###w##.
  ..####w##w###.
  ..##.####w.##.
  .r#..####..##.
  .###.#####..#.
`);
const FLIES = [
  rowsOf('#.............# ##...........## ####..#.#..#### .####.###.####. ..###########.. ...#.#####.#... ......###...... ......#.#......'),
  rowsOf('............... ......#.#...... ......###...... ..###########.. .#############. ###..#####..### #.....###.....# ......#.#......'),
];
const IN_THE_DARK = { r: '#65537d', '#': '#372a47', w: '#1b1326', e: '#372a47' };
const IN_THE_LIGHT = { r: '#93716f', '#': '#4a3443', w: '#21151f', e: EYES };
const [asleep, awake] = [IN_THE_DARK, IN_THE_LIGHT].map((colors) => spriteOf(SITS, colors));
const SPRITES = { '-1': { asleep, awake }, 1: { asleep: flippedSprite(asleep), awake: flippedSprite(awake) } };
const WINGS = FLIES.map((rows) => spriteOf(rows, { '#': '#3d2e4c' }));

const WIDTH = SITS[0].length;
const HEIGHT = SITS.length;
const EVERY = { from: 104, more: 130 };
const ROOM = 8; // it needs so much of even roof at both sides

/**
 * Gargoyles on the roofs. They turn to where the light is.
 * @param {(x: number) => number} topAt  where the roof begins, along the strip
 * @param {number[]} chimneys  where there is no room for one
 * @returns {import('../../rooms/sleepers.js').Sleepers}
 */
export const gargoylesOn = (topAt, chimneys) => ({
  places: (width, random) => {
    const roofAt = (x) => topAt(alongStrip(x, width));
    const isEven = (x) => roofAt(x - ROOM) === roofAt(x) && roofAt(x + ROOM) === roofAt(x);
    const isFree = (x) => isEven(x) && chimneys.every((chimney) => Math.abs(chimney - alongStrip(x, width)) > ROOM + 4);
    const places = [];
    for (let x = 16 + Math.round(random() * EVERY.from); x < width - 12; x += EVERY.from + Math.round(random() * EVERY.more)) {
      while (!isFree(x)) x++;
      if (x < width - 12) places.push({ x, y: roofAt(x) - HEIGHT / 2, side: random() < 0.5 ? -1 : 1 });
    }
    return places;
  },
  draw: (pen, { x, y, side, isAwake, isAway }) => !isAway && pen.drawImage(SPRITES[side][isAwake ? 'awake' : 'asleep'], x - WIDTH / 2, y - HEIGHT / 2),
  leave: ({ x, y }) => flyOff({ x: x - WIDTH / 2, y: y - HEIGHT / 2 }, WINGS),
});
