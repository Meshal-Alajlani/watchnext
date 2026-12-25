import { isOnScreen } from '../../pixel/moves/pictureOf.js';
import { onHurry } from './hurry.js';
import { playPower } from './playPower.js';
import { middleOf } from './powers/places.js';
import { Stage } from './Stage.js';

const ROOT = document.documentElement;
const LONGEST_WAIT = 5000; // milliseconds, for the title's page. After that it opens without a power
const HOLD = 500; // milliseconds longer than the power, in case a picture comes late
const PICTURES_GO = 100; // milliseconds until the browser has surely taken its pictures away

/**
 * One title that opens with a power on the real site. While React goes to another page, the browser covers the site with a
 * picture of the old page and a live one of the new page (a view transition). The stage is a part of that, and opening.css
 * says which of the pictures is seen. So no page has to be copied, and the new one goes on loading behind the power.
 * It ends by itself, or as soon as the visitor does anything else.
 */
export class LiveOpening {
  static #latest = null;
  #from;
  #stage;
  #stop = () => {};
  #hold = null; // the animation that keeps the browser's pictures there
  #waiting;
  #stopWatching;
  #isOver = false;

  /** Right after the click, before the page changes. Nothing can be seen yet. @param {Element} poster */
  constructor(poster) {
    LiveOpening.#latest = this;
    this.#from = poster.getBoundingClientRect();
    ROOT.dataset.opening = 'old';
    ROOT.style.viewTransitionName = 'root'; // otherwise React only lets the poster take part, and not the pages
    this.#stage = new Stage(document.body, { poster, others: othersThan(poster), turnPage: (isNew) => (ROOT.dataset.opening = isNew ? 'new' : 'old') });
    this.#waiting = setTimeout(() => this.end(), LONGEST_WAIT);
    this.#stopWatching = onHurry(() => this.end());
  }

  /** The new page is there. @param {import('./playPower.js').Power} power */
  play(power, speed) {
    if (this.#isOver) return;
    clearTimeout(this.#waiting);
    const place = document.querySelector('.Movie__poster');
    if (!place) {
      this.end();
      return;
    }
    const duration = power.lasts(speed) + HOLD;
    this.#hold = ROOT.animate({ opacity: [1, 1] }, { duration, pseudoElement: '::view-transition-group(opening-front)' });
    this.#stop = playPower(power, this.#stage, { from: this.#from, to: place.getBoundingClientRect() }, speed, () => this.end());
  }

  /** The new page is there at once. */
  end() {
    if (this.#isOver) return;
    this.#isOver = true;
    clearTimeout(this.#waiting);
    this.#stopWatching();
    this.#stop();
    this.#stage.remove();
    this.#hold?.cancel();
    if (this.#hold) setTimeout(() => this.#letGo(), PICTURES_GO); // until then their styles have to stay, or they would fade
    else this.#letGo();
  }

  #letGo() {
    if (LiveOpening.#latest !== this) return; // the next one already needs them
    delete ROOT.dataset.opening;
    ROOT.style.viewTransitionName = '';
  }
}

/** The other posters in sight: where their middles are, and how big they are, in our pixels. */
function othersThan(poster) {
  const posters = [...document.querySelectorAll('.Poster__poster')].filter((other) => other !== poster && isOnScreen(other));
  return posters.map((other) => {
    const rect = other.getBoundingClientRect();
    return { ...middleOf(rect), size: Math.sqrt(rect.width * rect.height) / 2 };
  });
}
