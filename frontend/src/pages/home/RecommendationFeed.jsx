import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { ErrorMessage } from '../../components/ui/StateMessage.jsx';
import { useWithoutKnown } from '../../context/library/useWithoutKnown.js';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { PICKS_UNLOCK_AT } from '../../domain/recommendations.js';
import { likesIn } from '../../domain/sections.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';
import styles from './Home.module.css';
import { HomeHero } from './HomeHero.jsx';
import { StartCard } from './StartCard.jsx';
import { useWatching } from './useWatching.js';

const HERO_PICKS = 5; // how many top picks the hero card cycles through

/** The signed-in user's picks in one section: the invitation to rate, the top picks and the rows. */
export function RecommendationFeed({ section }) {
  const { profile } = useProfile();
  const feed = useApiQuery(queries.feed(section.key));
  const watching = useWatching(section);
  const withoutKnown = useWithoutKnown();
  const likes = likesIn(section, profile);
  // Movies rated or saved on this page leave the rows (and the top picks) right away. New seasons are about
  // shows the user already likes, so those stay.
  const rows = (feed.data?.rows ?? []).map((row) => ({
    ...row,
    size: row.items.length,
    items: row.source === 'season' ? row.items : withoutKnown(row.items),
  }));
  const topRow = findTopRow(rows);
  const picks = topRow?.items.slice(0, HERO_PICKS) ?? [];
  const pickIds = new Set(picks.map((item) => item.id));

  return (
    <>
      {profile && likes < PICKS_UNLOCK_AT && <StartCard section={section} likes={likes} target={PICKS_UNLOCK_AT} />}

      {feed.loading && <FeedSkeleton />}
      {feed.error && (
        <div className="container">
          <ErrorMessage error={feed.error} onRetry={feed.reload} />
        </div>
      )}
      {feed.data && (
        <>
          {picks.length > 0 && <HomeHero items={picks} moreTo={section.paths.picks} />}
          <MovieRow title="Continue watching" items={watching} note="watching" />
          {rows.map((row) => (
            <MovieRow
              key={row.key}
              title={row.title}
              items={row.items.filter((item) => !pickIds.has(item.id))}
              size={row === topRow ? row.size - HERO_PICKS : row.size}
              note={row.source === 'season' ? 'season' : 'because'}
              moreTo={row.key === 'picked' ? section.paths.picks : null}
            />
          ))}
        </>
      )}
    </>
  );
}

function FeedSkeleton() {
  return (
    <>
      <div className="container">
        <div className={styles.heroSkeleton} />
      </div>
      <MovieRow title="Loading your picks" loading />
    </>
  );
}

// The hero shows the best model picks: the top of "Picked for you" when there is one.
function findTopRow(rows) {
  const filled = rows.filter((r) => r.items.length > 0 && r.source !== 'season');
  return filled.find((r) => r.key === 'picked') ?? filled.find((r) => r.source === 'model') ?? filled[0];
}
