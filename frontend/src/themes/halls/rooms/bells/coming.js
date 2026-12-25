import { followEach } from '../../../pixel/follow.js';

const CARD = '.Upcoming__card';

/** How many releases the page announces. */
export const countComing = () => document.querySelectorAll(CARD).length;

/** Calls onChange when there is one more, or one less. Returns how to stop it. */
export const followComing = (onChange) =>
  followEach(CARD, () => {
    onChange();
    return onChange;
  });
