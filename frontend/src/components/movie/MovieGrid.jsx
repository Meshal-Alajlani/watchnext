import { useRef } from 'react';
import { useColumns } from '../../hooks/useColumns.js';
import { nextCard, useFocusAfterRemoval } from '../../hooks/useFocusAfterRemoval.js';
import { useSlideIntoPlace } from '../../hooks/useSlideIntoPlace.js';
import { CardSkeleton } from './CardSkeleton.jsx';
import { MovieCard } from './MovieCard.jsx';
import styles from './MovieGrid.module.css';

/**
 * A grid of movie cards on the page's own columns, used by search, watchlist, ratings and all picks. note, implied: see MovieCard.
 * loading: placeholders instead of cards, or after them while more are on the way.
 */
export function MovieGrid({ items = [], loading = false, note = null, implied = null }) {
  const grid = useRef(null);
  const columns = useColumns();
  const order = items.map((item) => item.id).join();
  useSlideIntoPlace(grid, order);
  useFocusAfterRemoval(grid, order, nextCard);
  const unfinished = (columns - (items.length % columns)) % columns;
  const placeholders = loading ? unfinished + columns * (items.length > 0 ? 1 : 2) : 0;

  return (
    <div ref={grid} className={styles.grid} aria-busy={loading}>
      {items.map((item) => (
        <MovieCard key={item.id} item={item} note={note} implied={implied} />
      ))}
      {Array.from({ length: placeholders }, (_, i) => (
        <CardSkeleton key={`placeholder-${i}`} />
      ))}
    </div>
  );
}
