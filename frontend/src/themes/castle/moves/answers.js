import { gatherBats, turnIntoBats } from './bats.js';
import { bite, heal } from './bite.js';
import { sendShadow } from './shadow.js';

/**
 * The powers that answer what the user does with a title.
 * @type {import('../../pixel/moves/answers.js').Moves}
 */
export const POWERS = {
  rate: ({ from, picture, after }) => {
    if (after === 'like') bite(from);
    else if (picture) gatherBats(picture); // on its own page the poster stays: the bats leave and are back at once
  },
  takeAway: ({ picture }) => turnIntoBats(picture),
  bringBack: ({ from, picture, before }) => {
    if (before === 'dislike' && picture) gatherBats(picture);
    else heal(from);
  },
  save: sendShadow,
};
