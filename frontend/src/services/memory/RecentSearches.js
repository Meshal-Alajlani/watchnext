const NOTE = 'searches';
const MOST = 8;

/** The last searches that found something, the newest first. Kept on the device, where signing out deletes them. */
export class RecentSearches {
  #device;

  /** @param {import('./DeviceMemory.js').DeviceMemory} device */
  constructor(device) {
    this.#device = device;
  }

  get all() {
    return this.#device.note(NOTE) ?? [];
  }

  add(query) {
    const others = this.all.filter((earlier) => earlier.toLowerCase() !== query.toLowerCase());
    this.#device.keepNote(NOTE, [query, ...others].slice(0, MOST));
  }

  clear() {
    this.#device.keepNote(NOTE, []);
  }
}
