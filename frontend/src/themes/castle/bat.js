import { bothHalves, rowsOf, spriteOf } from '../pixel/letters.js';
import { EYES } from './colors.js';

/** A flying bat from above: its wings up, and down. '#' is the bat, 'e' its eyes. */
export const WINGS = [
  bothHalves(rowsOf('#...... ##...#. ####.## .###### ..####e ....### ......#'), 1),
  bothHalves(rowsOf('.....#. .....## ...###e .###### ####### ##..### #.....#'), 1),
];
export const BAT = { width: WINGS[0][0].length, height: WINGS[0].length };

const HANGING = bothHalves(rowsOf('.#.. .##. .### ##w# ##w# ##w# ##w# .##w ..## ..e# ..## ..#.'), 1);
const FUR = '#2e223c';
const FOLD = '#46365a';

export const flyingBats = (color = '#1a1222', eyes = EYES) => WINGS.map((rows) => spriteOf(rows, { '#': color, e: eyes }));

/** Upside down and wrapped in its wings: asleep, and with its eyes open. */
export function hangingBats() {
  return {
    asleep: spriteOf(HANGING, { '#': FUR, w: FOLD, e: FOLD }),
    awake: spriteOf(HANGING, { '#': FUR, w: FOLD, e: EYES }),
  };
}
export const HANGING_BAT = { width: HANGING[0].length, height: HANGING.length };
