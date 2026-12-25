import { climbBack, dropBehindShelf } from './behindShelf.js';
import { stampOn } from './stamp.js';
import { sendTicket } from './ticket.js';

/**
 * What the hands of the shop do with a title.
 * @type {import('../../pixel/moves/answers.js').Moves}
 */
export const HANDS = {
  rate: ({ from, picture, after }) => stampOn(from, after, picture !== undefined),
  takeAway: ({ picture }) => dropBehindShelf(picture),
  bringBack: ({ from, picture, before, after }) => {
    if (before === 'dislike' && picture) climbBack(picture);
    else if (after) stampOn(from, after, picture !== undefined);
  },
  save: sendTicket,
};
