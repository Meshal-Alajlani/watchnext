import { memo } from 'react';
import { Link } from 'react-router';
import { useItemActions } from '../../context/library/useItemActions.js';
import { summaryLine } from '../../domain/format.js';
import { showLength } from '../../domain/seasons.js';
import { useOpenTitle } from '../../hooks/useOpenTitle.js';
import { Icon } from '../ui/Icon.jsx';
import { Rating } from '../ui/Rating.jsx';
import { CardActions } from './CardActions.jsx';
import styles from './MovieCard.module.css';
import { OpeningPoster } from './OpeningPoster.jsx';

/**
 * A poster card with quick like, dislike and watchlist buttons.
 * note: 'because' adds why it was picked, 'length' how long the whole show takes, 'rating' its IMDb rating, null nothing.
 * memo: when a page redraws, cards that show the same item stay as they are.
 */
export const MovieCard = memo(function MovieCard({ item, note = null }) {
  const actions = useItemActions(item);
  const { opening, link } = useOpenTitle(item);
  const label = item.year ? `${item.title} (${item.year})` : item.title;

  return (
    <article className={styles.card}>
      <div className={styles.media}>
        <Link {...link} className={styles.link} aria-label={label}>
          <OpeningPoster item={item} opening={opening} alt={`Poster of ${item.title}`} />
        </Link>
        <div className={styles.badges} aria-hidden="true">
          <span className={styles.state}>
            {actions.myRating === 'like' && (
              <span className={`${styles.badge} ${styles.liked}`}>
                <Icon name="thumbUp" size={13} filled />
              </span>
            )}
            {actions.myRating === 'dislike' && (
              <span className={`${styles.badge} ${styles.disliked}`}>
                <Icon name="thumbDown" size={13} filled />
              </span>
            )}
            {actions.inWatchlist && (
              <span className={`${styles.badge} ${styles.saved}`}>
                <Icon name="bookmark" size={13} filled />
              </span>
            )}
          </span>
          {item.mature && <span className={`${styles.badge} ${styles.mature}`}>18+</span>}
        </div>
        <CardActions item={item} actions={actions} variant="overlay" />
      </div>
      <div className={styles.text}>
        <h3 className={styles.title} title={item.title}>
          {item.title}
        </h3>
        <p className={styles.meta}>
          {note === 'rating' && <Rating value={item.imdbRating} className={styles.rating} />}
          {summaryLine(item)}
        </p>
        {note === 'length' && <p className={styles.length}>{showLength(item.seasons)}</p>}
        {note === 'because' && item.because && (
          <p className={styles.because} title={`Because you liked ${item.because.title}`}>
            Because you liked {item.because.title}
          </p>
        )}
      </div>
    </article>
  );
});
