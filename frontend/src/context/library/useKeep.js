import { useLibrary } from './LibraryContext.js';
import { useStateOf } from './useStateOf.js';

/**
 * Returns `keep(items, belongs)`: the titles that still belong in a list. belongs(state, item) looks at the thumb,
 * the watchlist and the place as they are right now. A title that was changed a moment ago stays a little longer, so the
 * button is seen to answer before the card leaves.
 */
export function useKeep() {
  const { store } = useLibrary();
  const stateOf = useStateOf();
  return (items, belongs) => items?.filter((item) => store.hasJustChanged(item.id) || belongs(stateOf(item), item));
}
