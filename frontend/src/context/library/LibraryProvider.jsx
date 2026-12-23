import { useMemo } from 'react';
import { PERSONAL_KINDS } from '../../services/cache/queries.js';
import { useAuth } from '../auth/AuthContext.js';
import { useProfile } from '../profile/ProfileContext.js';
import { useServices } from '../services/ServicesContext.js';
import { useToast } from '../toast/ToastContext.js';
import { LibraryContext } from './LibraryContext.js';
import { LibraryStore } from './LibraryStore.js';

/**
 * Keeps the user's thumbs and watchlist choices in one place, so a movie shows the same state
 * in every row and page. Updates are optimistic: the screen changes at once, and goes back
 * with a message if the server refuses.
 */
export function LibraryProvider({ children }) {
  const { api, cache } = useServices();
  const { user } = useAuth();
  const { refresh: refreshProfile } = useProfile();
  const toast = useToast();
  const userId = user?.id ?? null;

  const library = useMemo(() => {
    const store = new LibraryStore(userId); // a new user starts with an empty one

    const setRating = async (item, rating, previous) => {
      store.record(item.id, { myRating: rating });
      try {
        if (rating === null) await api.clearRating(item.id);
        else await api.rate(item.id, rating === 'like');
        cache.markOld(PERSONAL_KINDS);
        // Rated movies leave recommendation rows, so say what happened.
        if (rating === 'like') toast.show(`Liked "${item.title}"`);
        if (rating === 'dislike') toast.show(`"${item.title}" won't be suggested again`);
        refreshProfile();
      } catch (error) {
        store.record(item.id, { myRating: previous });
        toast.show(error.message, 'error');
      }
    };

    const setInWatchlist = async (item, inWatchlist) => {
      store.record(item.id, { inWatchlist });
      try {
        if (inWatchlist) await api.addToWatchlist(item.id);
        else await api.removeFromWatchlist(item.id);
        cache.markOld(PERSONAL_KINDS);
        toast.show(inWatchlist ? 'Added to your watchlist' : 'Removed from your watchlist');
        refreshProfile();
      } catch (error) {
        store.record(item.id, { inWatchlist: !inWatchlist });
        toast.show(error.message, 'error');
      }
    };

    return { store, setRating, setInWatchlist };
  }, [api, cache, refreshProfile, toast, userId]);

  return <LibraryContext value={library}>{children}</LibraryContext>;
}
