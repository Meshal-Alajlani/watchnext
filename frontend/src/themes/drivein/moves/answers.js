import { briefly } from '../../pixel/effect.js';
import { blowAway } from './blowAway.js';
import { blowGust } from './gust.js';
import { sendPlane } from './paperPlane.js';

/**
 * The wind answers what the user does with a title.
 * @returns {import('../../pixel/moves/answers.js').Moves}
 */
export function windMoves(palette) {
  const lean = ({ picture, after }) => after !== null && briefly(picture, 'dv-lean', 240);
  return {
    rate: (answer) => {
      blowGust(answer.from, palette);
      lean(answer);
    },
    takeAway: ({ picture }) => blowAway(picture),
    bringBack: (answer) => {
      blowGust(answer.from, palette, { isBackwards: true });
      lean(answer);
    },
    save: (from, tab) => sendPlane(from, tab, palette),
  };
}
