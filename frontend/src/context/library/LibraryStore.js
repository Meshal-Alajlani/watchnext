const STAYS_FOR = 420; // milliseconds

/**
 * What the user rated, saved or started since the lists on screen were loaded. Observer pattern: components subscribe and
 * read only what they need, so liking one movie redraws its own card and not the hundred others on the page.
 * One store belongs to one user (see LibraryProvider).
 */
export class LibraryStore {
  #changes = new Map(); // item id => { myRating?, inWatchlist?, mySeason?, myEpisode? }
  #justChanged = new Map(); // item id => the timer that ends it
  #listeners = new Set();
  #version = 0;

  /** @param {string|null} userId  whose choices these are; null when signed out */
  constructor(userId) {
    this.userId = userId;
  }

  /** Calls the listener after every change. Returns a function that stops it. */
  subscribe = (listener) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** Different after every change, for lists that depend on all of them. */
  version = () => this.#version;

  /** The changes of one item. The same object until that item changes again, so React can compare it. */
  changeOf(id) {
    return this.#changes.get(id);
  }

  /** Whether an item changed a moment ago. Lists keep it that long, so the button is seen to answer before the card leaves. */
  hasJustChanged(id) {
    return this.#justChanged.has(id);
  }

  record(id, change) {
    this.#changes.set(id, { ...this.#changes.get(id), ...change });
    clearTimeout(this.#justChanged.get(id));
    this.#justChanged.set(id, setTimeout(() => this.#settle(id), STAYS_FOR));
    this.#tellAll();
  }

  #settle(id) {
    this.#justChanged.delete(id);
    this.#tellAll();
  }

  #tellAll() {
    this.#version += 1;
    this.#listeners.forEach((listener) => listener());
  }
}

/** The item as the API sent it, with the user's newer choices on top. */
export function withChange(item, change) {
  return {
    myRating: change && 'myRating' in change ? change.myRating : (item.myRating ?? null),
    inWatchlist: change && 'inWatchlist' in change ? change.inWatchlist : Boolean(item.inWatchlist),
    mySeason: change && 'mySeason' in change ? change.mySeason : (item.mySeason ?? null),
    myEpisode: change && 'myEpisode' in change ? change.myEpisode : (item.myEpisode ?? null),
  };
}
