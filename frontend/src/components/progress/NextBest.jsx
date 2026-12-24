import { nextBest, nextBestLabel, nextBestShort } from '../../domain/bestEpisodes.js';
import { Rating } from '../ui/Rating.jsx';
import styles from './NextBest.module.css';

/** "One of its best episodes is 4 away ★ 9.8", or shorter where that needs two lines. Nothing when there is none soon. */
export function NextBest({ item, place, className = '' }) {
  const best = nextBest(item, place);
  if (!best) return null;

  return (
    <p className={`${styles.best} ${className}`}>
      <span className={styles.sentence}>
        {nextBestLabel(best)} <Rating value={best.rating} />
      </span>
      <span className={styles.short}>
        <Rating value={best.rating} /> {nextBestShort(best)}
      </span>
    </p>
  );
}
