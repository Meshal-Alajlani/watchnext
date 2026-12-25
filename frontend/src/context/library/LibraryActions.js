import { hasJustSeenAll, NOT_WATCHING, progressMessage } from '../../domain/progress.js';
import { withChange } from './LibraryStore.js';
import { SaveQueue } from './SaveQueue.js';

/**
 * Rates and saves titles for the user, and remembers where they stopped. The screen changes at once and the server
 * follows. If the server refuses, the screen goes back and a message says why.
 */
export class LibraryActions {
  #store;
  #api;
  #toast;
  #onChange;
  #onSaved;
  #queue = new SaveQueue();
  #saved = new Map(); // item id => its state as the server knows it, for titles that were changed

  /**
   * @param {import('./LibraryStore.js').LibraryStore} store
   * @param {import('../../services/api/MovieApi.js').MovieApi} api
   * @param {{show: Function}} toast
   * @param {(change: {item: object, before: object, after: object, isUndo: boolean}) => void} onChange  called at once, with the screen
   * @param {(before: object, after: object) => void} onSaved  called after the server saved something
   */
  constructor({ store, api, toast, onChange, onSaved }) {
    this.#store = store;
    this.#api = api;
    this.#toast = toast;
    this.#onChange = onChange;
    this.#onSaved = onSaved;
  }

  /**
   * rating: 'like', 'dislike', or null to take it away. A title that gets rated was watched, so it leaves the watchlist.
   * Nobody goes on with a show that isn't for them, so a dislike also ends "Continue watching".
   * quiet: no message when it's saved, for a page that shows the likes itself.
   */
  setRating = (item, rating, { quiet = false } = {}) => {
    const before = this.#stateOf(item);
    const place = rating === 'dislike' ? NOT_WATCHING : null;
    const after = { ...before, ...place, myRating: rating, inWatchlist: before.inWatchlist && rating === null };
    return this.#change(item, before, after, {
      message: quiet ? null : ratingMessage(item, before, after),
      undoMessage: undoMessage(item, before, after),
    });
  };

  setInWatchlist = (item, inWatchlist) => {
    const before = this.#stateOf(item);
    const after = { ...before, inWatchlist };
    return this.#change(item, before, after, {
      message: inWatchlist ? 'Added to your watchlist' : 'Removed from your watchlist',
      undoMessage: undoMessage(item, before, after),
    });
  };

  /**
   * place: where the user is now (see domain/progress.js). Having seen a show doesn't say whether it was good, so
   * whoever has seen all of one without rating it is asked.
   */
  setPlace = (item, place) => {
    const before = this.#stateOf(item);
    const after = { ...before, ...place };
    if (!hasMoved(before, after)) return undefined;
    const asks = before.myRating === null && hasJustSeenAll(item.seasons, before, after);
    return this.#change(item, before, after, {
      message: asks ? `Did you like "${item.title}"?` : progressMessage(item.seasons, after),
      undoMessage: progressMessage(item.seasons, before),
      actions: asks ? this.#ratings(item) : [],
    });
  };

  #stateOf(item) {
    return withChange(item, this.#store.changeOf(item.id));
  }

  /** The answers to "Did you like it?" */
  #ratings(item) {
    return [
      { label: 'Like', icon: 'thumbUp', onClick: () => this.setRating(item, 'like') },
      { label: 'Not for me', icon: 'thumbDown', onClick: () => this.setRating(item, 'dislike') },
    ];
  }

  /**
   * The message is there at once, like the change itself. Only when saving fails another one takes its place.
   * @param {object} about
   * @param {string|null} about.message      what to say; null says nothing
   * @param {string|null} [about.undoMessage]  what to say when it's undone; without it there is no Undo
   * @param {object[]} [about.actions]       other buttons for the message
   * @param {() => string|null} [about.addedAt]  puts a title back in its old place on the watchlist
   * @param {boolean} [about.isUndo]         takes the change before this one back
   */
  async #change(item, before, after, about) {
    const { message, undoMessage: undone = null, actions = [], addedAt = () => null, isUndo = false } = about;
    let removed = null; // when it had been added to the watchlist it leaves
    const undo = () => this.#change(item, after, before, { message: undone, addedAt: () => removed, isUndo: true });
    this.#onChange({ item, before, after, isUndo });
    this.#store.record(item.id, after);
    this.#toast.show(message, 'info', undone ? [...actions, { label: 'Undo', onClick: undo, isUndo: true }] : actions);

    const { result, isNewest } = await this.#queue.add(item.id, async () => {
      const saved = await this.#save(item.id, before, after, addedAt());
      removed = saved.removed; // in here, because an Undo that is already waiting is saved right after this
      return saved;
    });
    if (!result.error || !isNewest) return; // the change after this one brings the server and the screen together
    this.#store.record(item.id, result.saved);
    const again = () => this.#change(item, this.#stateOf(item), after, about);
    this.#toast.show(`"${item.title}" wasn't saved. ${result.error.message}`, 'error', [{ label: 'Try again', onClick: again }]);
  }

  async #save(id, before, after, addedAt) {
    const known = this.#saved.get(id) ?? before;
    const result = await this.#send(id, known, after, addedAt);
    this.#saved.set(id, result.saved);
    if (result.saved !== known) this.#onSaved(known, result.saved);
    return result;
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
      if (hasMoved(before, after)) {
        await this.#sendPlace(id, after);
        saved = { ...saved, mySeason: after.mySeason, myEpisode: after.myEpisode };
      }
      return { saved, removed, error: null };
    } catch (error) {
      return { saved, removed, error };
    }
  }

  #sendRating(id, rating) {
    return rating === null ? this.#api.clearRating(id) : this.#api.rate(id, rating === 'like');
  }

  #sendPlace(id, { mySeason, myEpisode }) {
    return mySeason === null ? this.#api.clearPlace(id) : this.#api.setPlace(id, { season: mySeason, episode: myEpisode });
  }

  /** @returns {Promise<string|null>} when the title had been added, if this took it off the list */
  async #sendWatchlist(id, inWatchlist, addedAt) {
    if (!inWatchlist) return this.#api.removeFromWatchlist(id);
    await this.#api.addToWatchlist(id, { addedAt });
    return null;
  }
}

function hasMoved(before, after) {
  return after.mySeason !== before.mySeason || after.myEpisode !== before.myEpisode;
}

/** What to say after Undo: the most useful thing that is back. */
function undoMessage(item, before, after) {
  if (before.inWatchlist !== after.inWatchlist) return before.inWatchlist ? 'Back on your watchlist' : 'Off your watchlist again';
  return hasMoved(before, after) ? progressMessage(item.seasons, before) : 'Undone';
}

/** Rated titles leave the suggestions and the watchlist, so say what happened. */
function ratingMessage(item, before, { myRating }) {
  if (myRating === null) return before.myRating === 'like' ? 'Like removed' : `"${item.title}" can be suggested again`;
  if (before.inWatchlist) return myRating === 'like' ? 'Liked, and off your watchlist' : 'Not for you, and off your watchlist';
  return myRating === 'like' ? `Liked "${item.title}"` : `"${item.title}" won't be suggested again`;
}
