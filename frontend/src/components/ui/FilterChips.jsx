import styles from './FilterChips.module.css';

/** A scrolling row of filter chips; one can be selected. options: [{ value, label, count }], count only if there is one. */
export function FilterChips({ options, value, onChange, label }) {
  return (
    <div className={styles.chips} role="group" aria-label={label}>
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
