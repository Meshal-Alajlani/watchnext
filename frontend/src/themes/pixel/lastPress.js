/**
 * Remembers which button was pressed last and where it was, so an effect can start there: by the time the app says that
 * something changed, the button may be gone.
 */
export class LastPress {
  #rect = null;
  #listeners = new AbortController();

  constructor() {
    const options = { capture: true, signal: this.#listeners.signal };
    window.addEventListener('pointerdown', (event) => this.#remember(event), options);
    window.addEventListener('keydown', (event) => ['Enter', ' '].includes(event.key) && this.#remember(event), options);
  }

  /** @returns {DOMRect|null} */
  get rect() {
    return this.#rect;
  }

  end() {
    this.#listeners.abort();
  }

  #remember(event) {
    this.#rect = event.target.closest?.('button, a, summary, label')?.getBoundingClientRect() ?? null;
  }
}
