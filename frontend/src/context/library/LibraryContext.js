import { createContext, useContext } from 'react';

export const LibraryContext = createContext(null);

/**
 * The user's thumbs, watchlist choices and places in shows: `store` (a LibraryStore), `setRating(item, rating, options)`,
 * `setInWatchlist(item, inWatchlist)` and `setPlace(item, place)` (see LibraryActions). It stays the same object while
 * the choices change. Components use useItemActions or useMyPlace for one item, or useStateOf to filter a list.
 */
export function useLibrary() {
  const library = useContext(LibraryContext);
  if (!library) throw new Error('useLibrary must be used inside <LibraryProvider>.');
  return library;
}
