import { wantsCalm } from '../calm.js';
import { LastPress } from '../lastPress.js';
import { pictureOf } from './pictureOf.js';

const SHEET_CLOSES = 120; // milliseconds: until then an open sheet hides the page
const WATCHLIST = '.TabBar__tab[href$="/watchlist"], .NavBar__link[href$="/watchlist"]';

/**
 * @typedef {object} Answer
 * @property {DOMRect} from                the poster, or what was pressed when there is no poster in sight
 * @property {Element|undefined} picture   the poster
 * @property {string|null} before          the rating: 'like', 'dislike' or null
 * @property {string|null} after
 */

/**
 * How a theme answers what the user does with a title.
 * @typedef {object} Moves
 * @property {(answer: Answer) => void} rate       it was rated and stays on the page
 * @property {(answer: Answer) => void} takeAway   not for me: it leaves the page, so there is always a picture
 * @property {(answer: Answer) => void} bringBack  the rating was undone
 * @property {(from: DOMRect, tab: Element, picture?: Element) => void} save  it's on the watchlist now. tab: the link to it
 */

/** Calls the moves whenever something changes. Returns how to end it. */
export function answerChanges(moments, moves) {
  const press = new LastPress();
  const answer = ({ item, before, after, isUndo }) => {
    const picture = pictureOf(item, press.rect);
    const from = picture?.getBoundingClientRect() ?? press.rect;
    if (!from) return;
    if (after.myRating !== before.myRating) {
      const move = moveFor(moves, { picture, rating: after.myRating, isUndo });
      move?.({ from, picture, before: before.myRating, after: after.myRating });
    } else if (after.inWatchlist && !before.inWatchlist) {
      const tab = [...document.querySelectorAll(WATCHLIST)].find((link) => link.offsetWidth > 0);
      if (tab) moves.save(from, tab, picture);
    }
  };
  const stop = moments.on('change', (change) => {
    const hasSheet = document.querySelector('dialog[open]') !== null;
    setTimeout(answer, hasSheet && !wantsCalm() ? SHEET_CLOSES : 0, change);
  });
  return () => {
    stop();
    press.end();
  };
}

function moveFor(moves, { picture, rating, isUndo }) {
  const leavesPage = picture && !picture.matches('.Movie__poster');
  if (rating === 'dislike' && leavesPage) return moves.takeAway;
  if (isUndo) return moves.bringBack;
  return rating === null ? null : moves.rate;
}
