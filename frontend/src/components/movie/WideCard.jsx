import { memo } from 'react';
import { useItemActions } from '../../context/library/useItemActions.js';
import { summaryLine } from '../../domain/format.js';
import { seasonCountdown, seasonNews, showLength } from '../../domain/seasons.js';
import { CardActions } from './CardActions.jsx';
import styles from './WideCard.module.css';
import { WideCardFrame } from './WideCardFrame.jsx';

/**
 * A poster with its text beside it, for rows too short to fill the page with posters. Takes MovieCard's props,
 * and note 'season': what is new in this show.
 */
export const WideCard = memo(function WideCard({ item, note = null }) {
  const actions = useItemActions(item);

  return (
    <WideCardFrame item={item}>
      <p className={styles.meta}>
        {summaryLine(item)}
        {item.mature && <span className={styles.mature}> · 18+</span>}
      </p>
      {note === 'season' && <News seasons={item.seasons} />}
      {note === 'length' && <p className={styles.news}>{showLength(item.seasons)}</p>}
      {note === 'because' && item.because && <p className={styles.because}>Because you liked {item.because.title}</p>}
      <div className={styles.actions}>
        <CardActions item={item} actions={actions} variant="compact" />
      </div>
    </WideCardFrame>
  );
});

function News({ seasons }) {
  const countdown = seasonCountdown(seasons);
  return (
    <p className={styles.news}>
      {seasonNews(seasons)}
      {countdown && <span className={styles.countdown}>{countdown}</span>}
    </p>
  );
}
