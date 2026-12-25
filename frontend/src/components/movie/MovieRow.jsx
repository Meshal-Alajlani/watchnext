import { Link } from 'react-router';
import { useCarousel } from '../../hooks/useCarousel.js';
import { useColumns } from '../../hooks/useColumns.js';
import { nextCard, useFocusAfterRemoval } from '../../hooks/useFocusAfterRemoval.js';
import { useRowScroll } from '../../hooks/useRowScroll.js';
import { useSlideIntoPlace } from '../../hooks/useSlideIntoPlace.js';
import { useStillRow } from '../../hooks/useStillRow.js';
import { EdgeArrow } from '../ui/EdgeArrow.jsx';
import { Icon } from '../ui/Icon.jsx';
import { CardSkeleton } from './CardSkeleton.jsx';
import { MovieCard } from './MovieCard.jsx';
import styles from './MovieRow.module.css';
import { WatchingCard } from './WatchingCard.jsx';
import { WideCard } from './WideCard.jsx';

const CARDS_WITH_ROOM = { season: WideCard, watching: WatchingCard }; // these notes need the room beside the poster
const ROOMY = 5; // from this many columns, a short row would leave a hole

/**
 * A titled row of movies, as wide as the rest of the page and moved one screen at a time.
 * A row that can't fill the page with posters uses wide cards instead, so there is never an empty half.
 * Renders nothing when there are no items, so callers can pass any row safely.
 * moreTo: a page with the full list, shown as a "See all" link. note: what each card says besides
 * its title: 'because' (why it was picked), 'season' (what's new), 'length' (how long the whole show takes),
 * 'place' (where it belongs in a series), 'watching' (where the user stopped) or null.
 * size: how many the API sent, when some are left out here. It decides the look of the row, so rating a movie
 * doesn't change it.
 */
export function MovieRow({ title, items = [], size = items.length, loading = false, note = null, moreTo = null }) {
  const columns = useColumns();
  const { ref, page, pages, go } = useCarousel(items.length);
  const order = items.map((item) => item.id).join();
  useStillRow(ref, order);
  useRowScroll(ref, title, items.length > 0);
  useSlideIntoPlace(ref, order);
  useFocusAfterRemoval(ref, order, nextCard);

  if (!loading && items.length === 0) return null;

  const wide = note in CARDS_WITH_ROOM || (columns >= ROOMY && size > 0 && size < columns);
  const Card = wide ? (CARDS_WITH_ROOM[note] ?? WideCard) : MovieCard;

  return (
    <section className={styles.row} aria-label={title} aria-busy={loading}>
      <div className={`container ${styles.header}`}>
        <h2 className={styles.title}>{title}</h2>
        {moreTo && (
          <Link to={moreTo} className={styles.more}>
            See all
            <Icon name="chevronRight" size={15} strokeWidth={2.6} />
          </Link>
        )}
        {pages > 1 && (
          <div className={styles.pages} aria-hidden="true">
            {Array.from({ length: pages }, (_, i) => (
              <span key={i} className={`${styles.page} ${i === page ? styles.current : ''}`} />
            ))}
          </div>
        )}
      </div>
      <div className={`${styles.stage} ${wide ? styles.wide : ''}`}>
        <div ref={ref} className={styles.scroller}>
          {loading
            ? Array.from({ length: columns + 1 }, (_, i) => (
                <div key={i} className={styles.cell}>
                  <CardSkeleton />
                </div>
              ))
            : items.map((item) => (
                <div key={item.id} className={styles.cell}>
                  <Card item={item} note={note} />
                </div>
              ))}
        </div>
        {pages > 1 && (
          <>
            <EdgeArrow side="left" className={styles.arrow} label={`Scroll ${title} left`} off={page === 0} onClick={() => go(-1)} />
            <EdgeArrow side="right" className={styles.arrow} label={`Scroll ${title} right`} off={page === pages - 1} onClick={() => go(1)} />
          </>
        )}
      </div>
    </section>
  );
}
