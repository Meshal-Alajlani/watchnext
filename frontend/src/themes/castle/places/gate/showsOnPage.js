import { followEach } from '../../../pixel/follow.js';

const SHOW = '.WatchingCard__goOn';

/** How many shows the user is in the middle of. The page says it itself, in its row "Continue watching". */
export const countShows = () => document.querySelectorAll(SHOW).length;

/** Calls onChange when one more is there, or one less. Returns how to stop it. */
export const followShows = (onChange) =>
  followEach(SHOW, () => {
    onChange();
    return onChange;
  });
