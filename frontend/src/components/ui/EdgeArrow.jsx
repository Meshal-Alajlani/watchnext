import styles from './EdgeArrow.module.css';
import { Icon } from './Icon.jsx';

/**
 * A round glass arrow on the left or right edge of something with more to show: a row, or the top card.
 * The parent is positioned, and says where the arrows go with --arrow-top and --arrow-side (see the CSS).
 * An arrow with nowhere to go (off) fades out but stays in the page, so keyboard focus isn't lost.
 */
export function EdgeArrow({ side, label, onClick, off = false, className = '' }) {
  return (
    <button
      type="button"
      className={`${styles.arrow} ${styles[side]} ${off ? styles.off : ''} ${className}`}
      onClick={onClick}
      aria-label={label}
      aria-disabled={off}
      tabIndex={off ? -1 : undefined}
    >
      <Icon name={side === 'left' ? 'chevronLeft' : 'chevronRight'} size={24} strokeWidth={2.4} />
    </button>
  );
}
