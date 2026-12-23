import { withChange } from './LibraryStore.js';

/**
 * Rates and saves titles for the user. The screen changes at once and the server follows. If the server refuses, the
 * screen goes back and a message says why. Whatever took a title off the watchlist can be undone.
 */
export class LibraryActions {
  #store;
  #api;
  #toast;
  #onSaved;

  /**
   * @param {import('./LibraryStore.js').LibraryStore} store
   * @param {import('../../services/api/MovieApi.js').MovieApi} api
   * @param {{show: Function}} toast
   * @param {() => void} onSaved  called after the server saved something
   */
  constructor({ store, api, toast, onSaved }) {
    this.#store = store;
    this.#api = api;
    this.#toast = toast;
    this.#onSaved = onSaved;
  }

  /** rating: 'like', 'dislike', or null to take it away. A title that gets rated was watched, so it leaves the watchlist. */
  setRating = (item, rating) => {
    const before = this.#stateOf(item);
    const after = { myRating: rating, inWatchlist: before.inWatchlist && rating === null };
    return this.#change(item, before, after, ratingMessage(item, rating, before.inWatchlist));
  };

  setInWatchlist = (item, inWatchlist) => {
    const before = this.#stateOf(item);
    const message = inWatchlist ? 'Added to your watchlist' : 'Removed from your watchlist';
    return this.#change(item, before, { ...before, inWatchlist }, message);
  };

  #stateOf(item) {
    return withChange(item, this.#store.changeOf(item.id));
  }

  /** @param {string|null} [addedAt]  puts a title back in its old place on the watchlist */
  async #change(item, before, after, message, addedAt) {
    this.#store.record(item.id, after);
    const { saved, removed, error } = await this.#send(item.id, before, after, addedAt);
    if (saved !== before) this.#onSaved();
    if (error) {
      this.#store.record(item.id, saved);
      this.#toast.show(error.message, 'error');
      return;
    }
    const undo = () => this.#change(item, after, before, 'Back on your watchlist', removed);
    const leftWatchlist = before.inWatchlist && !after.inWatchlist;
    this.#toast.show(message, 'info', leftWatchlist ? { label: 'Undo', onClick: undo } : null);
  }

  /**
   * Tells the server what is different, one thing after the other. Answers how far it got: `saved` is what the server
   * knows now, `removed` when the title had been added to the watchlist it left, and `error` why it stopped.
   */
  async #send(id, before, after, addedAt) {
    let saved = before;
    let removed = null;
    try {
      if (after.myRating !== before.myRating) {
        await this.#sendRating(id, after.myRating);
        saved = { ...saved, myRating: after.myRating };
      }
      if (after.inWatchlist !== before.inWatchlist) {
        removed = await this.#sendWatchlist(id, after.inWatchlist, addedAt);
        saved = { ...saved, inWatchlist: after.inWatchlist };
      }
      return { saved, removed, error: null };
    } catch (error) {
      return { saved, removed, error };
    }
  }

  #sendRating(id, rating) {
    return rating === null ? this.#api.clearRating(id) : this.#api.rate(id, rating === 'like');
  }

  /** @returns {Promise<string|null>} when the title had been added, if this took it off the list */
  async #sendWatchlist(id, inWatchlist, addedAt) {
    if (!inWatchlist) return this.#api.removeFromWatchlist(id);
    await this.#api.addToWatchlist(id, { addedAt });
    return null;
  }
}

/** Rated titles leave the suggestions and the watchlist, so say what happened. Taking a rating away needs no message. */
function ratingMessage(item, rating, wasSaved) {
  if (rating === null) return null;
  if (wasSaved) return rating === 'like' ? 'Liked, and off your watchlist' : 'Not for you, and off your watchlist';
  return rating === 'like' ? `Liked "${item.title}"` : `"${item.title}" won't be suggested again`;
}
