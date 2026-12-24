import { memo } from 'react';
import { useMyPlace } from '../../context/library/useMyPlace.js';
import { placeLines, seasonProgress } from '../../domain/progress.js';
import { NextBest } from '../progress/NextBest.jsx';
import { NextEpisodeButton } from '../progress/NextEpisodeButton.jsx';
import { PlacePicker } from '../progress/PlacePicker.jsx';
import { Icon } from '../ui/Icon.jsx';
import { ProgressLine } from '../ui/ProgressLine.jsx';
import styles from './WatchingCard.module.css';
import { WideCardFrame } from './WideCardFrame.jsx';

/** A show the user is in the middle of: the episode they are on, how far the season is, and the button to go on. */
export const WatchingCard = memo(function WatchingCard({ item }) {
  const { place, moveTo } = useMyPlace(item);
  const [season, episode] = placeLines(item.seasons, place);

  return (
    <WideCardFrame item={item}>
      <PlacePicker item={item} place={place} onChange={moveTo} className={styles.place}>
        <span className={styles.season}>{season}</span>
        <span className={styles.episode}>
          {episode ?? 'Choose the episode'}
          <Icon name="chevronDown" size={15} strokeWidth={2.6} />
        </span>
      </PlacePicker>
      <NextBest item={item} place={place} className={styles.best} />
      <div className={styles.goOn}>
        <ProgressLine value={seasonProgress(item.seasons, place)} />
        <NextEpisodeButton item={item} place={place} onChange={moveTo} className={styles.next} />
      </div>
    </WideCardFrame>
  );
});
