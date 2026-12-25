import { wantsCalm } from '../../pixel/calm.js';

const GLIDES = 520; // milliseconds
const PAUSE = 34; // from one picture to the next
const PARTS = ['x', 'y', 'across', 'up'];

/** @typedef {{x: number, y: number, across: number, up: number}} Oval  its middle, and half of its size */

/**
 * The moonlight on the wall: one oval. It isn't a part of any page: when the page changes, it glides on from where it was.
 */
export class Beam {
  /** Where it is now. @type {Oval|null} */
  oval = null;
  #aim = null;
  #timer = 0;

  /** @param {Oval} aim @param {() => void} redraw */
  glideTo(aim, redraw) {
    if (this.#aim && PARTS.every((part) => this.#aim[part] === aim[part])) return;
    clearInterval(this.#timer);
    this.#aim = aim;
    if (!this.oval || wantsCalm()) {
      this.oval = aim;
      redraw();
      return;
    }
    const [from, began] = [this.oval, performance.now()];
    this.#timer = setInterval(() => {
      const time = Math.min(1, (performance.now() - began) / GLIDES);
      this.oval = between(from, aim, 1 - (1 - time) ** 3);
      if (time === 1) clearInterval(this.#timer);
      redraw();
    }, PAUSE);
  }

  /** It stays where it is, and nobody hears of it anymore. */
  rest() {
    clearInterval(this.#timer);
    this.#aim = null;
  }
}

const between = (from, to, part) => Object.fromEntries(PARTS.map((name) => [name, Math.round(from[name] + (to[name] - from[name]) * part)]));
