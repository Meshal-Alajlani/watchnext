import { useState } from 'react';
import { episodesIn, isWatching, NOT_WATCHING, placeAfterAll, seasonNumbers } from '../../domain/progress.js';
import { seasonName } from '../../domain/seasons.js';
import { Button } from '../ui/Button.jsx';
import { FilterChips } from '../ui/FilterChips.jsx';
import { EpisodeGrid } from './EpisodeGrid.jsx';
import styles from './PlaceChoices.module.css';

/**
 * The seasons of a show and the episodes of one of them. Looking at another season changes nothing: only an episode or
 * one of the buttons is an answer, which goes to onChoose as a place (see domain/progress.js).
 */
export function PlaceChoices({ item, place, onChoose }) {
  const { seasons } = item;
  const numbers = seasonNumbers(seasons);
  const [season, setSeason] = useState(Math.min(place.mySeason ?? 1, numbers.length));
  const episodes = episodesIn(seasons, season);
  const [roomFor, setRoomFor] = useState(episodes); // the longest season looked at: the panel grows, but never jumps back
  const seenAll = place.mySeason !== null && !isWatching(seasons, place);

  const lookAt = (number) => {
    setSeason(number);
    setRoomFor(Math.max(roomFor, episodesIn(seasons, number)));
  };

  return (
    <>
      <div>
        <p className={styles.show}>{item.title}</p>
        <h2 className={styles.question}>{episodes > 0 ? 'Which episode are you on?' : 'Which season are you on?'}</h2>
      </div>
      <div className={styles.seasons}>
        <FilterChips
          label="Season"
          options={numbers.map((number) => ({ value: number, label: seasonName({ season: number }) }))}
          value={season}
          onChange={lookAt}
          wheel
        />
      </div>
      {episodes > 0 && (
        <EpisodeGrid
          key={season}
          season={season}
          count={episodes}
          roomFor={roomFor}
          place={place}
          onChoose={(myEpisode) => onChoose({ mySeason: season, myEpisode })}
        />
      )}
      <Button size="sm" variant="plain" className={styles.onlySeason} onClick={() => onChoose({ mySeason: season, myEpisode: null })}>
        {episodes > 0 ? `Save season ${season} without an episode` : `Save season ${season}`}
      </Button>
      <div className={styles.ends}>
        <Button icon="check" variant={seenAll ? 'primary' : 'secondary'} aria-pressed={seenAll} onClick={() => onChoose(placeAfterAll(seasons))}>
          Seen everything
        </Button>
        {place.mySeason !== null && <Button onClick={() => onChoose(NOT_WATCHING)}>Not watching</Button>}
      </div>
    </>
  );
}
