import styles from './ProgressLine.module.css';

/** A thin line that fills up. value: from 0 to 1. Only a picture: the text beside it says the same. */
export function ProgressLine({ value, className = '' }) {
  return (
    <span className={`${styles.line} ${className}`} aria-hidden="true">
      <span className={styles.done} style={{ transform: `scaleX(${value})` }} />
    </span>
  );
}
