import facts from './CardFacts.module.css';
import styles from './MovieCard.module.css';

/** The shape of a MovieCard while its movie is loading. It uses the card's own text styles, so both are equally tall. */
export function CardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.skeleton} />
      <div className={styles.text}>
        <p className={styles.title}>&nbsp;</p>
        <p className={`${facts.facts} ${styles.facts}`}>&nbsp;</p>
      </div>
    </div>
  );
}
