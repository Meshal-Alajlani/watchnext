import { cardFacts } from '../../domain/format.js';
import { Rating } from '../ui/Rating.jsx';
import styles from './CardFacts.module.css';

/** The small line under a title: "★ 8.8 · 2008 · 18+ · 5 seasons". What doesn't fit goes on to a second line. */
export function CardFacts({ item, className = '' }) {
  return (
    <span className={`${styles.facts} ${className}`}>
      {item.imdbRating && (
        <span className={styles.fact}>
          <Rating value={item.imdbRating} className={styles.rating} />
        </span>
      )}
      {cardFacts(item).map(({ text, mature }) => (
        <span key={text} className={`${styles.fact} ${mature ? styles.mature : ''}`}>
          {text}
        </span>
      ))}
    </span>
  );
}
