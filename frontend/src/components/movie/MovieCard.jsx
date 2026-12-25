import { memo } from 'react';
import { Link } from 'react-router';
import { useItemActions } from '../../context/library/useItemActions.js';
import { showLength } from '../../domain/seasons.js';
import { useOpenTitle } from '../../hooks/useOpenTitle.js';
import { Icon } from '../ui/Icon.jsx';
import { CardActions } from './CardActions.jsx';
import { CardFacts } from './CardFacts.jsx';
import styles from './MovieCard.module.css';
import { OpeningPoster } from './OpeningPoster.jsx';

/**
 * A poster card with quick like, dislike and watchlist buttons.
 * note: 'because' adds why it was picked, 'length' how long the whole show takes, 'place' where it belongs in a series,
 * null nothing.
 * implied: 'like', 'dislike' or 'saved' on a page where every title is that, so the posters don't all say it.
 * memo: when a page redraws, cards that show the same item stay as they are.
 */
export const MovieCard = memo(function MovieCard({ item, note = null, implied = null }) {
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
          {actions.myRating === 'like' && implied !== 'like' && (
            <span className={`${styles.badge} ${styles.liked}`}>
              <Icon name="thumbUp" size={13} filled />
            </span>
          )}
          {actions.myRating === 'dislike' && implied !== 'dislike' && (
            <span className={`${styles.badge} ${styles.disliked}`}>
              <Icon name="thumbDown" size={13} filled />
            </span>
          )}
          {actions.inWatchlist && implied !== 'saved' && (
            <span className={`${styles.badge} ${styles.saved}`}>
              <Icon name="bookmark" size={13} filled />
            </span>
          )}
        </div>
        <CardActions item={item} actions={actions} variant="overlay" />
      </div>
      <div className={styles.text}>
        <h3 className={styles.title} title={item.title}>
          {item.title}
        </h3>
        <CardFacts item={item} className={styles.facts} />
        {note === 'length' && <p className={styles.note}>{showLength(item.seasons)}</p>}
        {note === 'place' && <p className={styles.note}>{item.place}</p>}
        {note === 'because' && item.because && (
          <p className={styles.because} title={`Because you liked ${item.because.title}`}>
            Because you liked {item.because.title}
          </p>
        )}
      </div>
    </article>
  );
});
