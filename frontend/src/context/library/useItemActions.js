import { useSyncExternalStore } from 'react';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';
import { useWhenSignedIn } from './useWhenSignedIn.js';

/**
 * Current thumbs and watchlist state for one movie, plus the actions to change it.
 * The returned object matches RateButtons' props, so it can be spread straight into it.
 */
export function useItemActions(item) {
  const { store, setRating, setInWatchlist } = useLibrary();
  const change = useSyncExternalStore(store.subscribe, () => store.changeOf(item.id)); // redraws for this item only
  const whenSignedIn = useWhenSignedIn();
  const { myRating, inWatchlist } = withChange(item, change);

  return {
    myRating,
    inWatchlist,
    onLike: whenSignedIn(() => setRating(item, myRating === 'like' ? null : 'like')),
    onDislike: whenSignedIn(() => setRating(item, myRating === 'dislike' ? null : 'dislike')),
    onToggleWatchlist: whenSignedIn(() => setInWatchlist(item, !inWatchlist)),
  };
}
