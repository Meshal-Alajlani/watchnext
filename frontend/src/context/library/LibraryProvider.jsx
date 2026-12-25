import { useMemo } from 'react';
import { PERSONAL_KINDS, PROGRESS_KINDS } from '../../services/cache/queries.js';
import { useAuth } from '../auth/AuthContext.js';
import { useProfile } from '../profile/ProfileContext.js';
import { useServices } from '../services/ServicesContext.js';
import { useToast } from '../toast/ToastContext.js';
import { LibraryActions } from './LibraryActions.js';
import { LibraryContext } from './LibraryContext.js';
import { LibraryStore } from './LibraryStore.js';

/**
 * Keeps the user's thumbs, watchlist choices and places in shows together, so a movie shows the same state in every row and page.
 * It only connects the parts: LibraryStore remembers the choices, LibraryActions changes them.
 */
export function LibraryProvider({ children }) {
  const { api, cache, moments } = useServices();
  const { user } = useAuth();
  const { refresh: refreshProfile } = useProfile();
  const toast = useToast();
  const userId = user?.id ?? null;

  const library = useMemo(() => {
    const store = new LibraryStore(userId); // a new user starts with an empty one
    const onSaved = (before, after) => {
      if (isOneStepFurther(before, after)) {
        cache.markOld(PROGRESS_KINDS);
        return;
      }
      cache.markOld(PERSONAL_KINDS);
      refreshProfile();
    };
    const onChange = (change) => moments.tell('change', change);
    const { setRating, setInWatchlist, setPlace } = new LibraryActions({ store, api, toast, onChange, onSaved });
    return { store, setRating, setInWatchlist, setPlace };
  }, [api, cache, moments, refreshProfile, toast, userId]);

  return <LibraryContext value={library}>{children}</LibraryContext>;
}

/** Another episode of a show that was started before. The picks and the user's numbers stay the same, so nothing else is asked again. */
function isOneStepFurther(before, after) {
  const samePicks = before.myRating === after.myRating && before.inWatchlist === after.inWatchlist;
  return samePicks && before.mySeason !== null && after.mySeason !== null;
}
