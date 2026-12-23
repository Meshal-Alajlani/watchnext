import { Icon } from './Icon.jsx';
import styles from './Rating.module.css';

/** A star and an IMDb rating, like "★ 8.4". Nothing without a rating. It has the size of the text around it. */
export function Rating({ value, className = '' }) {
  if (!value) return null;
  return (
    <span className={`${styles.rating} ${className}`}>
      <Icon name="star" size="1em" filled />
      <span className="sr-only"> IMDb rating </span>
      {value.toFixed(1)}
    </span>
  );
}
