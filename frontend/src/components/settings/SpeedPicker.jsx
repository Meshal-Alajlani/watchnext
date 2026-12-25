import { useId, useSyncExternalStore } from 'react';
import { useServices } from '../../context/services/ServicesContext.js';
import { SPEEDS } from '../../domain/speeds.js';
import styles from './SpeedPicker.module.css';
import { SpeedPreview } from './SpeedPreview.jsx';

/** How fast the theme's animations are: a slider with a few steps, and a small picture that shows the chosen one. */
export function SpeedPicker() {
  const { speed } = useServices();
  const now = useSyncExternalStore(speed.subscribe, speed.now);
  const step = SPEEDS.findIndex(({ id }) => id === now);
  const slider = useId();

  return (
    <div className={styles.picker}>
      <SpeedPreview />
      <label htmlFor={slider} className={styles.label}>
        Speed
      </label>
      <div className={styles.slider}>
        <input
          id={slider}
          type="range"
          max={SPEEDS.length - 1}
          value={step}
          aria-valuetext={SPEEDS[step].name}
          onChange={(event) => speed.choose(SPEEDS[event.target.value].id)}
        />
      </div>
      <div className={styles.names} aria-hidden="true">
        {SPEEDS.map(({ id, name }) => (
          <span key={id} className={`${styles.name} ${id === now ? styles.chosen : ''}`}>
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
