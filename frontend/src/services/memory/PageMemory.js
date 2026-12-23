const STORAGE_KEY = 'watchnext:pages';
const MOST = 60; // places kept; the oldest leaves first

/**
 * Remembers how the visitor left each page: how far down it was, how far each row was moved, which top pick was shown.
 * A `place` is one step in the browser's history, so the same page can be remembered twice, each time as it was.
 * save() puts it in the tab's own storage, because phones close tabs in the background and load them again later.
 */
export class PageMemory {
  #places; // place => { name: value }
  #storage;

  /** @param {Storage|null} storage  null: nothing survives a reload */
  constructor(storage) {
    this.#storage = storage;
    this.#places = new Map(this.#saved());
  }

  get(place, name) {
    return this.#places.get(place)?.[name];
  }

  set(place, name, value) {
    this.#put(place, { ...this.#places.get(place), [name]: value });
  }

  /** The same page got a new step in the history, for example after choosing another filter. */
  copy(from, to) {
    if (this.#places.has(from)) this.#put(to, this.#places.get(from));
  }

  forget(place) {
    this.#places.delete(place);
  }

  save() {
    try {
      this.#storage?.setItem(STORAGE_KEY, JSON.stringify([...this.#places]));
    } catch {
      // Storage is full or blocked: going back still works until the page is reloaded.
    }
  }

  #put(place, values) {
    this.#places.delete(place); // so it moves to the end of the line
    this.#places.set(place, values);
    if (this.#places.size > MOST) this.#places.delete(this.#places.keys().next().value);
  }

  #saved() {
    try {
      return JSON.parse(this.#storage?.getItem(STORAGE_KEY) ?? '[]');
    } catch {
      return [];
    }
  }
}
