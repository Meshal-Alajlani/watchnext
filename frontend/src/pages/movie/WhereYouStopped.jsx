import { NextBest } from '../../components/progress/NextBest.jsx';
import { NextEpisodeButton } from '../../components/progress/NextEpisodeButton.jsx';
import { PlacePicker } from '../../components/progress/PlacePicker.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { ProgressLine } from '../../components/ui/ProgressLine.jsx';
import { useMyPlace } from '../../context/library/useMyPlace.js';
import { hasSeasonsToChoose, placeName, seasonParts, seasonProgress } from '../../domain/progress.js';
import styles from './WhereYouStopped.module.css';

/** "Where you stopped: Season 3 · Episode 5", with the button for the next one and what is close. Nothing for movies. */
export function WhereYouStopped({ item }) {
  const { place, moveTo } = useMyPlace(item);
  if (!hasSeasonsToChoose(item.seasons)) return null;

  return (
    <>
      <div className={styles.card}>
        <PlacePicker item={item} place={place} onChange={moveTo} className={styles.place}>
          <span className={styles.label}>Where you stopped</span>
          <span className={styles.name}>
            {placeName(item.seasons, place)}
            <Icon name="chevronDown" size={16} strokeWidth={2.4} />
          </span>
        </PlacePicker>
        <NextEpisodeButton item={item} place={place} onChange={moveTo} className={styles.next} />
        {place.mySeason !== null && (
          <ProgressLine value={seasonProgress(item.seasons, place)} parts={seasonParts(item.seasons, place)} className={styles.line} />
        )}
      </div>
      <NextBest item={item} place={place} className={styles.best} />
    </>
  );
}
