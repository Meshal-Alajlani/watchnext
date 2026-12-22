import { useState } from 'react';
import { Link } from 'react-router';
import { useCarousel } from '../../hooks/useCarousel.js';
import { useColumns } from '../../hooks/useColumns.js';
import { Icon } from '../ui/Icon.jsx';
import { MovieCard } from './MovieCard.jsx';
import styles from './MovieRow.module.css';
import { WideCard } from './WideCard.jsx';

const ROOMY = 5; // from this many columns, a short row would leave a hole

/**
 * A titled row of movies, as wide as the rest of the page and moved one screen at a time.
 * A row that can't fill the page with posters uses wide cards instead, so there is never an empty half.
 * Renders nothing when there are no items, so callers can pass any row safely.
 * moreTo: a page with the full list, shown as a "See all" link. note: what each card says besides
 * its title: 'because' (why it was picked), 'season' (what's new) or null.
 */
export function MovieRow({ title, items = [], loading = false, note = null, moreTo = null }) {
  const columns = useColumns();
  const { ref, page, pages, go } = useCarousel(items.length);
  // Decided by how many there were at first, so rating a movie doesn't change the look of its row.
  const [firstCount] = useState(items.length);

  if (!loading && items.length === 0) return null;

  const wide = note === 'season' || (columns >= ROOMY && firstCount > 0 && firstCount < columns);
  const Card = wide ? WideCard : MovieCard;

  return (
    <section className={styles.row} aria-label={title}>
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
            ? Array.from({ length: columns + 1 }, (_, i) => <div key={i} className={`${styles.cell} ${styles.skeleton}`} />)
            : items.map((item) => (
                <div key={item.id} className={styles.cell}>
                  <Card item={item} note={note} />
                </div>
              ))}
        </div>
        {pages > 1 && (
          <>
            <Arrow side="left" label={`Scroll ${title} left`} off={page === 0} onClick={() => go(-1)} />
            <Arrow side="right" label={`Scroll ${title} right`} off={page === pages - 1} onClick={() => go(1)} />
          </>
        )}
      </div>
    </section>
  );
}

// An arrow with nowhere to go fades out but stays in the page, so keyboard focus isn't lost.
function Arrow({ side, label, off, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.arrow} ${styles[side]} ${off ? styles.off : ''}`}
      onClick={onClick}
      aria-label={label}
      aria-disabled={off}
    >
      <Icon name={side === 'left' ? 'chevronLeft' : 'chevronRight'} size={24} strokeWidth={2.4} />
    </button>
  );
}
