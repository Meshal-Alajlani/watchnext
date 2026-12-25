const PAUSE = 80; // milliseconds from one picture to the next

/** Something that goes on for a while after somebody touched it. */
export class Moment {
  #lasts;
  #redraw;
  #began = null;
  #timer = 0;

  /** @param {number} lasts  milliseconds @param {() => void} redraw */
  constructor(lasts, redraw) {
    this.#lasts = lasts;
    this.#redraw = redraw;
  }

  get isOn() {
    return this.#began !== null;
  }

  /** How many milliseconds it's been going on. */
  get time() {
    return this.isOn ? performance.now() - this.#began : 0;
  }

  start() {
    this.end();
    this.#began = performance.now();
    this.#timer = setInterval(() => {
      if (this.time >= this.#lasts) this.end();
      this.#redraw();
    }, PAUSE);
    this.#redraw();
  }

  end() {
    clearInterval(this.#timer);
    this.#began = null;
  }
}
