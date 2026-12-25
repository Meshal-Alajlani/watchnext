import { memo } from 'react';
import { useMyPlace } from '../../context/library/useMyPlace.js';
import { placeLines, seasonParts, seasonProgress } from '../../domain/progress.js';
import { NextBest } from '../progress/NextBest.jsx';
import { NextEpisodeButton } from '../progress/NextEpisodeButton.jsx';
import { PlacePicker } from '../progress/PlacePicker.jsx';
import { Icon } from '../ui/Icon.jsx';
import { ProgressLine } from '../ui/ProgressLine.jsx';
import styles from './WatchingCard.module.css';
import { WideCardFrame } from './WideCardFrame.jsx';

/** A show the user is in the middle of. */
export const WatchingCard = memo(function WatchingCard({ item }) {
  const { place, moveTo } = useMyPlace(item);
  const [season, episode] = placeLines(item.seasons, place);
  const State = episode === null ? OnlySeason : AtEpisode;

  return (
    <WideCardFrame item={item}>
      <State item={item} place={place} season={season} episode={episode} onChange={moveTo} />
    </WideCardFrame>
  );
});

/** The episode they are on, how far the season is, and the button to go on. */
function AtEpisode({ item, place, season, episode, onChange }) {
  return (
    <>
      <PlacePicker item={item} place={place} onChange={onChange} className={styles.place}>
        <span className={styles.season}>{season}</span>
        <span className={styles.episode}>
          {episode}
          <Icon name="chevronDown" size={15} strokeWidth={2.6} />
        </span>
      </PlacePicker>
      <NextBest item={item} place={place} className={styles.best} />
      <div className={styles.goOn}>
        <ProgressLine value={seasonProgress(item.seasons, place)} parts={seasonParts(item.seasons, place)} className={styles.line} />
        <NextEpisodeButton item={item} place={place} onChange={onChange} className={styles.next} />
      </div>
    </>
  );
}

/** They only said the season, so there is no progress to show. The button asks for the episode. */
function OnlySeason({ item, place, season, onChange }) {
  return (
    <>
      <p className={`${styles.season} ${styles.alone}`}>{season}</p>
      <div className={styles.goOn}>
        <PlacePicker item={item} place={place} onChange={onChange} className={`${styles.choose} ${styles.next}`}>
          Set episode
        </PlacePicker>
      </div>
    </>
  );
}
