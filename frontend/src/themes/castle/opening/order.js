import { drain } from './powers/drain.js';
import { gaze } from './powers/gaze.js';

/** Gaze is how he usually opens a title. Drain takes more of the visitor's time, so it comes once in five and stays special. */
export const ORDER = [gaze, gaze, drain, gaze, gaze];

/** Returns a function that gives the next one on every call, and starts again after the last. */
export function inTurn(list, first = 0) {
  let turn = first;
  return () => list[turn++ % list.length];
}
