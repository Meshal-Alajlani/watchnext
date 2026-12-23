import { useEffect, useRef } from 'react';
import { useSidewaysWheel } from '../../hooks/useSidewaysWheel.js';
import styles from './FilterChips.module.css';

/**
 * A scrolling row of filter chips; one can be selected. options: [{ value, label, count }], count only if there is one.
 * wheel: the mouse wheel moves the row, for long ones in a panel.
 */
export function FilterChips({ options, value, onChange, label, wheel = false }) {
  const chips = useRef(null);
  useSidewaysWheel(chips, wheel);

  // The selected one moves to the middle, so the ones beside it can be reached. Moves only the row, never the page.
  useEffect(() => {
    const row = chips.current;
    const selected = row.querySelector('[aria-pressed="true"]');
    if (selected) row.scrollLeft = selected.offsetLeft - row.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
  }, [value]);

  return (
    <div ref={chips} className={styles.chips} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={option.value === value}
          className={`${styles.chip} ${option.value === value ? styles.active : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <span className={styles.count}>{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
