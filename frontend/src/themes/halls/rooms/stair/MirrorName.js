import { wantsCalm } from '../../../pixel/calm.js';
import { TURNED } from './mirror.js';

const STEP = 70; // milliseconds from one letter to the next

/** The name on the plate: its letters turn around one after the other while somebody looks into the mirror, and back again. */
export class MirrorName {
  #isLookedAt;
  #redraw;
  #timer = 0;
  /** How many letters are turned. */
  turned = 0;

  /** @param {() => boolean} isLookedAt @param {() => void} redraw */
  constructor(isLookedAt, redraw) {
    this.#isLookedAt = isLookedAt;
    this.#redraw = redraw;
  }

  /** From 0 to 1. */
  get part() {
    return this.turned / TURNED.length;
  }

  /** Has to be called when somebody may have begun to look, or stopped. */
  follow() {
    if (this.#aim === this.turned) return;
    clearInterval(this.#timer);
    this.#timer = setInterval(() => this.#step(), STEP);
    this.#step();
  }

  end() {
    clearInterval(this.#timer);
  }

  get #aim() {
    return this.#isLookedAt() ? TURNED.length : 0;
  }

  #step() {
    this.turned = wantsCalm() ? this.#aim : this.turned + Math.sign(this.#aim - this.turned);
    if (this.turned === this.#aim) clearInterval(this.#timer);
    this.#redraw();
  }
}
