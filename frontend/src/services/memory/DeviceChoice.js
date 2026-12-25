/**
 * One thing that was chosen on this device, like the theme. It has its own place and not DeviceMemory, because signing out
 * empties that one, and how the site looks has nothing to do with who is signed in.
 */
export class DeviceChoice {
  #storage;
  #name;
  #kept;

  /** @param {Storage|null} storage  null: it's only known until the page is closed  @param {string} name */
  constructor(storage, name) {
    this.#storage = storage;
    this.#name = `watchnext:${name}`;
    this.#kept = storage?.getItem(this.#name) ?? null;
  }

  /** @returns {string|null} */
  get kept() {
    return this.#kept;
  }

  keep(value) {
    this.#kept = value;
    try {
      this.#storage?.setItem(this.#name, value);
    } catch {
      // full: it counts now, and only the next visit starts without it
    }
  }
}
