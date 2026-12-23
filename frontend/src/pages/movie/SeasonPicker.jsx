import { Icon } from '../../components/ui/Icon.jsx';
import { useMySeason } from '../../context/library/useMySeason.js';
import { hasSeasonsToChoose, indexOfSeason, seasonChoices } from '../../domain/progress.js';
import styles from './SeasonPicker.module.css';

/** "Where you stopped: Season 3". Opens the list of the device itself, on a phone the wheel. Nothing for movies. */
export function SeasonPicker({ item }) {
  const { mySeason, onChange } = useMySeason(item);
  if (!hasSeasonsToChoose(item.seasons)) return null;

  const choices = seasonChoices(item.seasons);
  const current = indexOfSeason(choices, mySeason);

  return (
    <div className={`${styles.picker} ${mySeason === null ? '' : styles.chosen}`}>
      <span aria-hidden="true">Where you stopped</span>
      <span className={styles.value} aria-hidden="true">
        {choices[current].label}
        <Icon name="chevronDown" size={16} strokeWidth={2.4} />
      </span>
      {/* Invisible and as large as the whole line, so a tap anywhere opens it. */}
      <select
        className={styles.select}
        aria-label="Where you stopped"
        value={current}
        onChange={(event) => onChange(choices[event.target.value].season)}
      >
        {choices.map(({ label }, i) => (
          <option key={label} value={i}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}
