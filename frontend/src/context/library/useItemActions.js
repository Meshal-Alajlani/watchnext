import { useSyncExternalStore } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { loginPath } from '../../domain/navigation.js';
import { useAuth } from '../auth/AuthContext.js';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';

/**
 * Current thumbs and watchlist state for one movie, plus the actions to change it.
 * The returned object matches RateButtons' props, so it can be spread straight into it.
 * Signed-out visitors are sent to sign in first, then brought back to the same page.
 */
export function useItemActions(item) {
  const { store, setRating, setInWatchlist } = useLibrary();
  const change = useSyncExternalStore(store.subscribe, () => store.changeOf(item.id)); // redraws for this item only
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { myRating, inWatchlist } = withChange(item, change);

  const whenSignedIn = (action) => () => {
    if (!user) {
      navigate(loginPath(location.pathname + location.search));
      return;
    }
    action();
  };

  return {
    myRating,
    inWatchlist,
    onLike: whenSignedIn(() => setRating(item, myRating === 'like' ? null : 'like', myRating)),
    onDislike: whenSignedIn(() => setRating(item, myRating === 'dislike' ? null : 'dislike', myRating)),
    onToggleWatchlist: whenSignedIn(() => setInWatchlist(item, !inWatchlist)),
  };
}
