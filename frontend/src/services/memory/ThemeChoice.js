const STORAGE_KEY = 'watchnext:theme';

/**
 * The theme that was chosen on this device. It has its own place and not DeviceMemory, because signing out empties that
 * one, and the look of the site has nothing to do with who is signed in.
 */
export class ThemeChoice {
  #storage;

  /** @param {Storage|null} storage  null: nothing is kept */
  constructor(storage) {
    this.#storage = storage;
  }

  /** @returns {string|null} */
  get id() {
    return this.#storage?.getItem(STORAGE_KEY) ?? null;
  }

  keep(id) {
    try {
      this.#storage?.setItem(STORAGE_KEY, id);
    } catch {
      // full: the theme is on now, and only the next visit starts without it
    }
  }
}
