import { progressMessage } from '../../domain/progress.js';
import { withChange } from './LibraryStore.js';

/**
 * Rates and saves titles for the user, and remembers where they stopped. The screen changes at once and the server follows. If the server refuses, the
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

  /**
   * rating: 'like', 'dislike', or null to take it away. A title that gets rated was watched, so it leaves the watchlist.
   * Nobody goes on with a show that isn't for them, so a dislike also ends "Continue watching".
   */
  setRating = (item, rating) => {
    const before = this.#stateOf(item);
    const after = {
      myRating: rating,
      inWatchlist: before.inWatchlist && rating === null,
      mySeason: rating === 'dislike' ? null : before.mySeason,
    };
    return this.#change(item, before, after, ratingMessage(item, rating, before.inWatchlist));
  };

  setInWatchlist = (item, inWatchlist) => {
    const before = this.#stateOf(item);
    const message = inWatchlist ? 'Added to your watchlist' : 'Removed from your watchlist';
    return this.#change(item, before, { ...before, inWatchlist }, message);
  };

  /** season: the one the user is on, or null when they aren't watching (see domain/progress.js) */
  setSeason = (item, season) => {
    const before = this.#stateOf(item);
    return this.#change(item, before, { ...before, mySeason: season }, progressMessage(item.seasons, season));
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
      if (after.mySeason !== before.mySeason) {
        await this.#sendSeason(id, after.mySeason);
        saved = { ...saved, mySeason: after.mySeason };
      }
      return { saved, removed, error: null };
    } catch (error) {
      return { saved, removed, error };
    }
  }

  #sendRating(id, rating) {
    return rating === null ? this.#api.clearRating(id) : this.#api.rate(id, rating === 'like');
  }

  #sendSeason(id, season) {
    return season === null ? this.#api.clearSeason(id) : this.#api.setSeason(id, season);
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
