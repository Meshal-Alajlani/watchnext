import { useSyncExternalStore } from 'react';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';
import { useWhenSignedIn } from './useWhenSignedIn.js';

/**
 * Current thumbs and watchlist state for one movie, plus the actions to change it.
 * The returned object matches RateButtons' props, so it can be spread straight into it.
 * quiet: a like or dislike shows no message.
 */
export function useItemActions(item, { quiet = false } = {}) {
  const { store, setRating, setInWatchlist } = useLibrary();
  const change = useSyncExternalStore(store.subscribe, () => store.changeOf(item.id)); // redraws for this item only
  const whenSignedIn = useWhenSignedIn();
  const { myRating, inWatchlist } = withChange(item, change);

  return {
    myRating,
    inWatchlist,
    onLike: whenSignedIn(() => setRating(item, myRating === 'like' ? null : 'like', { quiet }), 'rate'),
    onDislike: whenSignedIn(() => setRating(item, myRating === 'dislike' ? null : 'dislike', { quiet }), 'rate'),
    onToggleWatchlist: whenSignedIn(() => setInWatchlist(item, !inWatchlist), 'save'),
  };
}
