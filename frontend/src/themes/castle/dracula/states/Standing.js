import { SHOW_SECRET_MOVE } from '../events.js';
import { SECRET_MOVE } from './names.js';

/** He stands and breathes. After a few breaths it is time for his secret move. */
export class Standing {
  #breath;
  #breathsUntilMove;
  #time = 0;
  #breathsLeft = 0;

  /** @param {import('../Move.js').Move} breath  @param {() => number} breathsUntilMove  how many breaths he takes this time */
  constructor(breath, breathsUntilMove) {
    this.#breath = breath;
    this.#breathsUntilMove = breathsUntilMove;
  }

  enter() {
    this.#time = 0;
    this.#breathsLeft = this.#breathsUntilMove();
  }

  /** Changes only between two breaths: there he stands exactly as the secret move begins. */
  update(ms) {
    this.#time += ms;
    while (this.#time >= this.#breath.length) {
      this.#time -= this.#breath.length;
      this.#breathsLeft--;
      if (this.#breathsLeft <= 0) return { to: SECRET_MOVE, spare: this.#time };
    }
    return null;
  }

  tell(event) {
    return event === SHOW_SECRET_MOVE ? { to: SECRET_MOVE, spare: 0 } : null;
  }

  get rest() {
    return this.#breath.restAt(this.#time);
  }

  draw(pen, x, y) {
    this.#breath.draw(pen, x, y, this.#time);
  }
}
