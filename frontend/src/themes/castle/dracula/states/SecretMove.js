import { STANDING } from './names.js';

/** He wraps himself in his cape, waits, and opens it: the bats burst out. Once, then he stands again. */
export class SecretMove {
  #move;
  #burstAt;
  #releaseBats;
  #time = 0;
  #hasBurst = false;

  /** @param {import('../Move.js').Move} move  @param {number} burstAt  milliseconds  @param {(late: number) => void} releaseBats */
  constructor(move, burstAt, releaseBats) {
    this.#move = move;
    this.#burstAt = burstAt;
    this.#releaseBats = releaseBats;
  }

  enter() {
    this.#time = 0;
    this.#hasBurst = false;
  }

  update(ms) {
    this.#time += ms;
    if (!this.#hasBurst && this.#time >= this.#burstAt) {
      this.#hasBurst = true;
      this.#releaseBats(this.#time - this.#burstAt);
    }
    return this.#time >= this.#move.length ? { to: STANDING, spare: this.#time - this.#move.length } : null;
  }

  /** Nothing breaks it off: he finishes what he began. */
  tell() {
    return null;
  }

  get rest() {
    return this.#move.restAt(this.#time);
  }

  draw(pen, x, y) {
    this.#move.draw(pen, x, y, this.#time);
  }
}
