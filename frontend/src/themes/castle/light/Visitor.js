const TOUCH_LASTS = 1600; // milliseconds a touch gives light

/**
 * Where the visitor holds the candle: at the mouse, or for a moment where the screen was touched. Observer pattern:
 * whoever lives in the dark listens, and does with it what it wants.
 */
export class Visitor {
  /** In our pixels from the window's corner. null: no light. @type {{x: number, y: number}|null} */
  place = null;
  #listeners = new Set();
  #events = new AbortController();
  #waiting = 0;
  #touchEnds = 0;

  constructor() {
    const options = { signal: this.#events.signal, passive: true };
    window.addEventListener('pointermove', (event) => event.pointerType !== 'touch' && this.#moveTo(event), options);
    window.addEventListener('pointerdown', (event) => event.pointerType === 'touch' && this.#touch(event), options);
    window.addEventListener('scroll', () => this.#tellSoon(), options); // the walls moved under the light
    document.documentElement.addEventListener('pointerleave', (event) => event.pointerType !== 'touch' && this.#leave(), options);
  }

  /** Calls the listener when the light moved or went out. Returns a function that stops it. */
  follow(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  end() {
    this.#events.abort();
    cancelAnimationFrame(this.#waiting);
    clearTimeout(this.#touchEnds);
  }

  #moveTo({ clientX, clientY }) {
    this.place = { x: Math.round(clientX / 2), y: Math.round(clientY / 2) };
    this.#tellSoon();
  }

  #touch(event) {
    this.#moveTo(event);
    clearTimeout(this.#touchEnds);
    this.#touchEnds = setTimeout(() => this.#leave(), TOUCH_LASTS);
  }

  #leave() {
    this.place = null;
    this.#tellSoon();
  }

  #tellSoon() {
    if (this.#waiting) return;
    this.#waiting = requestAnimationFrame(() => {
      this.#waiting = 0;
      this.#listeners.forEach((listener) => listener(this.place));
    });
  }
}
