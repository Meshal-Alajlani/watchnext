import { hourNow } from '../pixel/hourNow.js';

const NIGHT = { from: 18, until: 5 }; // like the "Good evening" of the greeting

/**
 * Dracula sleeps by day and is up at night. Whoever wakes him keeps him up for the rest of the visit. Observer pattern:
 * his room, his coffin and the wall he stands on don't know each other.
 */
export class CountsHours {
  #isWoken = false;
  #listeners = new Set();

  get isUp() {
    const hour = hourNow();
    return this.#isWoken || hour >= NIGHT.from || hour < NIGHT.until;
  }

  get isWoken() {
    return this.#isWoken;
  }

  wake() {
    if (this.isUp) return;
    this.#isWoken = true;
    this.#listeners.forEach((listener) => listener());
  }

  /** Calls the listener when he is woken. Returns a function that stops it. */
  follow(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}
