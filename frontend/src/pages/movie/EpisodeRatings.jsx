import { FilterChips } from '../../components/ui/FilterChips.jsx';
import { useMyPlace } from '../../context/library/useMyPlace.js';
import { episodeImOn, inParts, partWith, seasonNear, seasonSummary } from '../../domain/episodeRatings.js';
import { seasonName } from '../../domain/seasons.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import styles from './EpisodeRatings.module.css';
import { RatingGrid } from './RatingGrid.jsx';
import { RatingScale } from './RatingScale.jsx';

const NOTHING = { season: null, part: null };

/**
 * What IMDb's voters gave each episode, one season at a time. It shows the season the user is on, and moves along with
 * them, until they choose one here. That choice is still there when they come back from another title.
 */
export function EpisodeRatings({ item }) {
  const { place } = useMyPlace(item);
  const [chosen, choose] = usePlaceState('episode-ratings', NOTHING);
  const seasons = item.episodeRatings;
  const { season, episodes } = seasonNear(seasons, chosen.season ?? place.mySeason);
  const mine = episodeImOn(item, place, season);
  const parts = inParts(episodes);
  const part = chosen.part ?? partWith(parts, mine);

  return (
    <section className={`container ${styles.section}`} aria-label="Episode ratings">
      <h2 className={styles.title}>
        Episode ratings <span className={styles.source}>IMDb</span>
      </h2>
      {seasons.length > 1 && (
        <FilterChips
          label="Season"
          options={seasons.map((one) => ({ value: one.season, label: seasonName(one) }))}
          value={season}
          onChange={(number) => choose({ season: number, part: null })}
        />
      )}
      <div className={styles.summary}>
        <p role="status">{seasonSummary(episodes)}</p>
        <RatingScale />
      </div>
      {parts.length > 1 && (
        <FilterChips
          label="Episodes"
          options={parts.map(({ label }, i) => ({ value: i, label }))}
          value={part}
          onChange={(number) => choose({ season, part: number })}
        />
      )}
      <RatingGrid episodes={parts[part].episodes} mine={mine} />
    </section>
  );
}
