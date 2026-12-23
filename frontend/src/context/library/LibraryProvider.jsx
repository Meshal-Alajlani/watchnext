import { useMemo } from 'react';
import { PERSONAL_KINDS } from '../../services/cache/queries.js';
import { useAuth } from '../auth/AuthContext.js';
import { useProfile } from '../profile/ProfileContext.js';
import { useServices } from '../services/ServicesContext.js';
import { useToast } from '../toast/ToastContext.js';
import { LibraryActions } from './LibraryActions.js';
import { LibraryContext } from './LibraryContext.js';
import { LibraryStore } from './LibraryStore.js';

/**
 * Keeps the user's thumbs, watchlist choices and seasons in one place, so a movie shows the same state in every row and page.
 * It only connects the parts: LibraryStore remembers the choices, LibraryActions changes them.
 */
export function LibraryProvider({ children }) {
  const { api, cache } = useServices();
  const { user } = useAuth();
  const { refresh: refreshProfile } = useProfile();
  const toast = useToast();
  const userId = user?.id ?? null;

  const library = useMemo(() => {
    const store = new LibraryStore(userId); // a new user starts with an empty one
    const onSaved = () => {
      cache.markOld(PERSONAL_KINDS);
      refreshProfile();
    };
    const { setRating, setInWatchlist, setSeason } = new LibraryActions({ store, api, toast, onSaved });
    return { store, setRating, setInWatchlist, setSeason };
  }, [api, cache, refreshProfile, toast, userId]);

  return <LibraryContext value={library}>{children}</LibraryContext>;
}
