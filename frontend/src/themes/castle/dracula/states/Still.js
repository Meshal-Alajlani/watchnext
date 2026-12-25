/** For visitors who asked for less movement: he only stands there. */
export class Still {
  #breath;

  /** @param {import('../Move.js').Move} breath */
  constructor(breath) {
    this.#breath = breath;
  }

  enter() {}

  update() {
    return null;
  }

  tell() {
    return null;
  }

  get rest() {
    return Infinity;
  }

  draw(pen, x, y) {
    this.#breath.draw(pen, x, y, 0);
  }
}
