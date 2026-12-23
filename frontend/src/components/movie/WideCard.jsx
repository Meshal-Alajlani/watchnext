import { memo } from 'react';
import { Link } from 'react-router';
import { useItemActions } from '../../context/library/useItemActions.js';
import { summaryLine } from '../../domain/format.js';
import { seasonCountdown, seasonNews } from '../../domain/seasons.js';
import { Poster } from './Poster.jsx';
import { RateButtons } from './RateButtons.jsx';
import styles from './WideCard.module.css';

/**
 * A poster with its text beside it, for rows too short to fill the page with posters. Takes MovieCard's props,
 * and note 'season': what is new in this show.
 */
export const WideCard = memo(function WideCard({ item, note = null }) {
  const actions = useItemActions(item);
  const countdown = note === 'season' ? seasonCountdown(item.seasons) : null;

  return (
    <article className={styles.card}>
      {item.poster && <div className={styles.glow} style={{ backgroundImage: `url("${item.poster}")` }} aria-hidden="true" />}
      {/* The title is the card's link and covers the whole card; the buttons lie above it. */}
      <Poster src={item.poster} title={item.title} className={styles.poster} />
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link to={`/movie/${item.id}`} className={styles.link}>
            {item.title}
          </Link>
        </h3>
        <p className={styles.meta}>
          {summaryLine(item)}
          {item.mature && <span className={styles.mature}> · 18+</span>}
        </p>
        {note === 'season' && (
          <p className={styles.news}>
            {seasonNews(item.seasons)}
            {countdown && <span className={styles.countdown}>{countdown}</span>}
          </p>
        )}
        {note === 'because' && item.because && <p className={styles.because}>Because you liked {item.because.title}</p>}
        <div className={styles.actions}>
          <RateButtons {...actions} title={item.title} variant="compact" />
        </div>
      </div>
    </article>
  );
});
