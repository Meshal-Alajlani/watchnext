import { wantsCalm } from '../../../pixel/calm.js';
import { areCurtainsClosed, keepCurtains } from './keptCurtains.js';

const FPS = 30;
const RINGS = { pull: 0.03, brake: 0.72 }; // how the rings slide along the rod
const HEM = { pull: 0.07, brake: 0.86 }; // the cloth below follows later, and swings
const STILL = 0.002;

/** Two curtains. The rings slide, and the heavy cloth below them swings behind. 0 is closed, 1 is open. */
export class Curtains {
  #aim = areCurtainsClosed() ? 0 : 1;
  #rings = { at: this.#aim, speed: 0 };
  #hems = { left: { at: this.#aim, speed: 0 }, right: { at: this.#aim, speed: 0 } };
  #timer = 0;
  #onMove;

  /** @param {() => void} onMove */
  constructor(onMove) {
    this.#onMove = onMove;
  }

  /** How far they are open at the top. */
  get opening() {
    return this.#rings.at;
  }

  /** How far one is open at a part of its height, from 0 at the rod to 1 at the floor. @param {'left'|'right'} side */
  openingAt(side, part) {
    return this.#rings.at + (this.#hems[side].at - this.#rings.at) * part ** 1.4;
  }

  pull() {
    this.#aim = this.#aim ? 0 : 1;
    keepCurtains(this.#aim === 0);
    if (!wantsCalm()) return this.#swing();
    this.#settle();
    return this.#onMove();
  }

  /** Somebody brushes past one. @param {number} push  to the right above 0 */
  brush(side, push) {
    if (wantsCalm()) return;
    this.#hems[side].speed += side === 'left' ? -push : push;
    this.#swing();
  }

  end() {
    clearInterval(this.#timer);
  }

  #swing() {
    clearInterval(this.#timer);
    this.#timer = setInterval(() => {
      follow(this.#rings, this.#aim, RINGS);
      const hems = Object.values(this.#hems);
      hems.forEach((hem) => follow(hem, this.#rings.at, HEM));
      if ([this.#rings, ...hems].every(({ at, speed }) => Math.abs(speed) < STILL && Math.abs(at - this.#aim) < STILL * 4)) this.#settle();
      this.#onMove();
    }, 1000 / FPS);
  }

  #settle() {
    clearInterval(this.#timer);
    [this.#rings, ...Object.values(this.#hems)].forEach((part) => Object.assign(part, { at: this.#aim, speed: 0 }));
  }
}

/** A spring: the farther away the aim is, the harder it pulls. */
function follow(part, aim, { pull, brake }) {
  part.speed = (part.speed + (aim - part.at) * pull) * brake;
  part.at += part.speed;
}
