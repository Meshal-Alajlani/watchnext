import { findTheme, ORIGINAL } from './themes.js';

const LONGEST_WAIT = 3000; // milliseconds
const PLAIN = Object.freeze({ id: ORIGINAL.id, icons: {}, logo: null });

/**
 * Puts a theme on the site and takes it off again. The app only reads `worn()`; everything else about a theme is inside
 * the theme itself.
 *
 * @typedef {object} Look  what a theme's index.js gives
 * @property {Object<string, import('./pixel/letters.js').Drawing>} icons  its own icons by name ('home', or 'home:on' for a filled one)
 * @property {import('./pixel/letters.js').Drawing|null} logo
 * @property {(moments: import('../services/events/Moments.js').Moments, tally: import('../services/events/Tally.js').Tally) => () => void} start
 *   brings it to life. Returns how to end it.
 */
export class ThemeSwitch {
  #choice;
  #moments;
  #tally;
  #listeners = new Set();
  #worn = PLAIN;
  #end = () => {};
  #latest = null; // the theme that was asked for last

  /**
   * @param {import('../services/memory/ThemeChoice.js').ThemeChoice} choice
   * @param {import('../services/events/Moments.js').Moments} moments
   * @param {import('../services/events/Tally.js').Tally} tally
   */
  constructor(choice, moments, tally) {
    this.#choice = choice;
    this.#moments = moments;
    this.#tally = tally;
  }

  /** What the site wears: { id, icons, logo }. The same object until it changes, so React can compare it. */
  worn = () => this.#worn;

  /** Calls the listener when another theme is on. Returns a function that stops it. */
  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Puts on the theme of the last visit. The site opens without it when it can't be loaded, or takes too long. */
  wearLast() {
    const ready = this.#wear(findTheme(this.#choice.id)).catch((error) => console.error(error));
    return Promise.race([ready, new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT))]);
  }

  /** Puts a theme on and remembers it. If it can't be loaded, this fails and the old one stays on. */
  async choose(id) {
    await this.#wear(findTheme(id));
    if (this.#latest.id === id) this.#choice.keep(id);
  }

  async #wear(theme) {
    this.#latest = theme;
    const look = theme.load ? (await theme.load()).default : null;
    if (this.#latest !== theme) return; // another one was chosen while this one was loading

    this.#end();
    document.documentElement.dataset.theme = theme.id;
    this.#end = look ? look.start(this.#moments, this.#tally) : () => {};
    this.#worn = look ? Object.freeze({ id: theme.id, icons: look.icons, logo: look.logo }) : PLAIN;
    this.#listeners.forEach((listener) => listener());
  }
}
