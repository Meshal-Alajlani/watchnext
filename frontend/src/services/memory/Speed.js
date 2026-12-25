import { knownSpeed } from '../../domain/speeds.js';

/** How fast the animations of a theme are, as chosen on this device. Tells whoever follows it when that changes (Observer). */
export class Speed {
  #choice;
  #listeners = new Set();

  /** @param {import('./DeviceChoice.js').DeviceChoice} choice */
  constructor(choice) {
    this.#choice = choice;
  }

  /** @returns {'fast'|'normal'|'slow'} */
  now = () => knownSpeed(this.#choice.kept);

  choose(id) {
    this.#choice.keep(id);
    this.#listeners.forEach((listener) => listener());
  }

  /** Calls the listener when another speed was chosen. Returns a function that stops it. */
  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };
}
