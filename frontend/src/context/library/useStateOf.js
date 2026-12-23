import { useSyncExternalStore } from 'react';
import { useLibrary } from './LibraryContext.js';
import { withChange } from './LibraryStore.js';

/** Returns `stateOf(item)`: its thumb, watchlist state and season right now. For lists that filter on it. */
export function useStateOf() {
  const { store } = useLibrary();
  useSyncExternalStore(store.subscribe, store.version); // look again after every change
  return (item) => withChange(item, store.changeOf(item.id));
}
