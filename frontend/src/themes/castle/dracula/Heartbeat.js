const LOOKS_AGAIN = 400; // milliseconds, while nobody sees him

/**
 * Time goes on for him, and he is drawn again exactly when something about him changes: seldom while he stands there, often
 * while his bats fly. While nobody sees him, time stands still.
 */
export class Heartbeat {
  #appearance;
  #isSeen;
  #redraw;
  #last = performance.now();
  #timer = 0;

  /** @param {import('./Appearance.js').Appearance} appearance  @param {{isSeen: () => boolean, redraw: () => void}} stage */
  constructor(appearance, { isSeen, redraw }) {
    this.#appearance = appearance;
    this.#isSeen = isSeen;
    this.#redraw = redraw;
    this.#beat();
  }

  tell(event) {
    clearTimeout(this.#timer);
    this.#goOn();
    this.#appearance.tell(event);
    this.#beat();
  }

  end() {
    clearTimeout(this.#timer);
  }

  #beat() {
    this.#goOn();
    const isSeen = this.#isSeen();
    if (isSeen) this.#redraw();
    const rest = isSeen ? Math.ceil(this.#appearance.rest) : LOOKS_AGAIN;
    if (rest < Infinity) this.#timer = setTimeout(() => this.#beat(), rest);
  }

  #goOn() {
    const now = performance.now();
    if (this.#isSeen()) this.#appearance.update(now - this.#last);
    this.#last = now;
  }
}
