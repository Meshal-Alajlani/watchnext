import { bandOf } from '../../domain/episodeRatings.js';
import styles from './RatingGrid.module.css';
import bands from './ratingBands.module.css';

/**
 * One box per episode: its number, and its rating on a green that is brighter the better it is. mine: the number of the
 * episode the user is on, or null. The boxes stay when the season changes, so their colors glide to the new ones.
 */
export function RatingGrid({ episodes, mine }) {
  return (
    <ul role="list" className={styles.grid} style={{ '--episodes': episodes.length }}>
      {episodes.map(({ number, rating }, i) => (
        <li key={i} className={`${styles.episode} ${bands[bandOf(rating)]}`} aria-current={number === mine || undefined}>
          <span className="sr-only">
            {`Episode ${number}: ${rating === null ? 'too few votes' : rating.toFixed(1)}${number === mine ? ", you're here" : ''}`}
          </span>
          <span className={styles.number} aria-hidden="true">
            {number}
          </span>
          <span className={styles.rating} aria-hidden="true">
            {rating === null ? '–' : rating.toFixed(1)}
          </span>
        </li>
      ))}
    </ul>
  );
}
