import { useEffect, useRef } from 'react';
import { isSeen } from '../../domain/progress.js';
import styles from './EpisodeGrid.module.css';

const IN_A_ROW = 7;

/**
 * The episodes of one season as numbers, like the days of a calendar: the seen ones, the one you're on, the rest.
 * roomFor: as high as if it had this many.
 */
export function EpisodeGrid({ season, count, roomFor, place, onChoose }) {
  const grid = useRef(null);

  // A long season starts where the user is.
  useEffect(() => {
    const current = grid.current.querySelector('[aria-current]');
    if (current) grid.current.scrollTop = current.offsetTop - grid.current.offsetTop - grid.current.clientHeight / 2;
  }, []);

  return (
    <div ref={grid} className={styles.grid} style={{ '--rows': Math.ceil(roomFor / IN_A_ROW) }} role="group" aria-label={`Episodes of season ${season}`}>
      {Array.from({ length: count }, (_, i) => i + 1).map((episode) => {
        const seen = isSeen(place, season, episode);
        const current = place.mySeason === season && place.myEpisode === episode;
        return (
          <button
            key={episode}
            type="button"
            className={`${styles.episode} ${seen ? styles.seen : ''}`}
            aria-label={`Episode ${episode}${seen ? ', seen' : ''}`}
            aria-current={current || undefined}
            onClick={() => onChoose(episode)}
          >
            {episode}
          </button>
        );
      })}
    </div>
  );
}
