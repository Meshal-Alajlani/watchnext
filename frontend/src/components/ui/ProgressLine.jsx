import styles from './ProgressLine.module.css';

/**
 * A thin line that fills up. value: from 0 to 1. Only a picture: the text beside it says the same.
 * parts: { count, done } when it stands for things that can be counted, like episodes. A theme can show each of them.
 */
export function ProgressLine({ value, parts = null, className = '' }) {
  return (
    <span className={`${styles.line} ${className}`} data-count={parts?.count} data-done={parts?.done} aria-hidden="true">
      <span className={styles.done} style={{ transform: `scaleX(${value})` }} />
    </span>
  );
}
