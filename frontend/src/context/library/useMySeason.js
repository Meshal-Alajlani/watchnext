import { useSyncExternalStore } from 'react';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';
import { useWhenSignedIn } from './useWhenSignedIn.js';

/** The season the user is on in one show, and the action to change it (see domain/progress.js for what it means). */
export function useMySeason(item) {
  const { store, setSeason } = useLibrary();
  const change = useSyncExternalStore(store.subscribe, () => store.changeOf(item.id));
  const whenSignedIn = useWhenSignedIn();
  const { mySeason } = withChange(item, change);
  return { mySeason, onChange: whenSignedIn((season) => setSeason(item, season)) };
}
