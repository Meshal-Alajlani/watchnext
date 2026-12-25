import { wantsCalm } from '../../pixel/calm.js';
import { playPower } from './playPower.js';
import { middleOf } from './powers/places.js';
import { Stage } from './Stage.js';

const FLAME_ARRIVES = 200; // milliseconds: the flame is at its candle first
const PAGE_STAYS = 1200; // milliseconds, then the row is back, ready for the next try
const TITLES = 2; // how many of the row are opened: the ones further on leave no room for his eyes on a phone

/** The small picture above the speed. It plays the powers one after the other, with the titles of SpeedPreview. */
export class Preview {
  #box;
  #speed;
  #nextPower;
  #turn = 0;
  #timer = 0;
  #rest = () => {};
  #unfollow;

  /**
   * @param {HTMLElement} box
   * @param {import('../../../services/memory/Speed.js').Speed} speed
   * @param {() => import('./playPower.js').Power} nextPower
   */
  constructor(box, speed, nextPower) {
    this.#box = box;
    this.#speed = speed;
    this.#nextPower = nextPower;
    this.#unfollow = speed.subscribe(() => this.#playIn(FLAME_ARRIVES));
    box.addEventListener('click', this.#play);
  }

  end() {
    this.#unfollow();
    this.#box.removeEventListener('click', this.#play);
    clearTimeout(this.#timer);
    this.#rest();
  }

  #playIn(ms) {
    clearTimeout(this.#timer);
    this.#timer = setTimeout(this.#play, ms);
  }

  #play = () => {
    clearTimeout(this.#timer);
    this.#rest();
    const posters = [...this.#box.querySelectorAll('.SpeedPreview__poster')];
    const pages = this.#box.querySelectorAll('.SpeedPreview__page');
    const chosen = 1 - (this.#turn++ % TITLES);
    const [poster, page] = [posters[chosen], pages[chosen]];
    if (!poster || wantsCalm()) return;

    const turnPage = (isNew) => (this.#box.dataset.page = isNew ? 'new' : 'old');
    const others = posters.filter((other) => other !== poster).map((other) => ({ ...middleOf(this.#placeOf(other)), size: other.offsetWidth }));
    const stage = new Stage(this.#box, { poster, others, turnPage });
    const way = { from: this.#placeOf(poster), to: this.#placeOf(page.querySelector('.SpeedPreview__place')) };
    poster.classList.add('pixel-gone');
    page.dataset.open = '';
    const stop = playPower(this.#nextPower(), stage, way, this.#speed.now(), () => {
      this.#timer = setTimeout(this.#rest, PAGE_STAYS);
    });
    this.#rest = () => {
      stop();
      stage.remove();
      poster.classList.remove('pixel-gone');
      delete page.dataset.open;
      delete this.#box.dataset.page;
      this.#rest = () => {};
    };
  };

  /** Seen from the corner of the small picture. */
  #placeOf(element) {
    const [box, { x, y, width, height }] = [this.#box, element].map((one) => one.getBoundingClientRect());
    return { x: x - box.x, y: y - box.y, width, height };
  }
}
