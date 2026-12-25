/**
 * Tells whoever listens that something just happened in the app, like a movie that was liked. Observer pattern: the app
 * doesn't know who listens or what they do with it, so a theme can add its own effects without touching the app.
 *
 * Moments: 'change' ({ item, before, after, isUndo }): the user rated, saved or went on with a title.
 */
export class Moments {
  #listeners = new Map(); // moment => the functions that wait for it

  /** Calls the listener every time. Returns a function that stops it. */
  on(moment, listener) {
    if (!this.#listeners.has(moment)) this.#listeners.set(moment, new Set());
    this.#listeners.get(moment).add(listener);
    return () => this.#listeners.get(moment).delete(listener);
  }

  tell(moment, details) {
    this.#listeners.get(moment)?.forEach((listener) => {
      try {
        listener(details);
      } catch (error) {
        console.error(error); // a broken effect must never stop what the user did
      }
    });
  }
}
