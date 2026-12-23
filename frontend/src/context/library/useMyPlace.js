import { useSyncExternalStore } from 'react';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';

/** Where the user is in one show, and the action to change it (see domain/progress.js for what a place is). */
export function useMyPlace(item) {
  const { store, setPlace } = useLibrary();
  const change = useSyncExternalStore(store.subscribe, () => store.changeOf(item.id)); // redraws for this item only
  const { mySeason, myEpisode } = withChange(item, change);
  return { place: { mySeason, myEpisode }, moveTo: (place) => setPlace(item, place) };
}
