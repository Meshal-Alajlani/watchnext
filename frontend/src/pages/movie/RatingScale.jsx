import { BANDS } from '../../domain/episodeRatings.js';
import bands from './ratingBands.module.css';
import styles from './RatingScale.module.css';

/** What the colors of the episodes mean, from the weakest to the best. The boxes say their rating too, so it's only for the eye. */
export function RatingScale() {
  return (
    <div className={styles.scale} aria-hidden="true">
      <span>Under {BANDS.at(-2).from}</span>
      {[...BANDS].reverse().map((band) => (
        <span key={band.name} className={`${styles.step} ${bands[band.name]}`} />
      ))}
      <span>{BANDS[0].from} and up</span>
    </div>
  );
}
