import { GenreChips } from '../components/movie/GenreChips.jsx';
import { Poster } from '../components/movie/Poster.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { useItemActions } from '../context/library/useItemActions.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { summaryLine } from '../domain/format.js';
import { PICKS_UNLOCK_AT } from '../domain/recommendations.js';
import { likesIn } from '../domain/sections.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePlaceState } from '../hooks/usePlaceState.js';
import { queries } from '../services/cache/queries.js';
import styles from './Onboarding.module.css';
import page from './Page.module.css';

const PAGE_SIZE = 40; // the API's maximum per request

/** "What do you like?": new users tap popular titles they enjoyed. */
export function OnboardingPage({ section }) {
  useDocumentTitle(`Pick ${section.plural} you like`);
  const [genre, setGenre] = usePlaceState('genre', null);
  const [pageCount, setPageCount] = usePlaceState('pages', 1);
  const { profile } = useProfile();
  const likes = likesIn(section, profile);
  const unlocked = likes >= PICKS_UNLOCK_AT;
  const progress = Math.min(likes / PICKS_UNLOCK_AT, 1);

  const chooseGenre = (value) => {
    setGenre(value);
    setPageCount(1);
  };

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>What do you like?</h1>
        <p className={page.subtitle}>
          Tap {section.plural} you enjoyed. Like at least {PICKS_UNLOCK_AT}, and {section.unlocks}.
        </p>
      </header>

      <div className={styles.filters}>
        <GenreChips genres={section.genres} value={genre} onChange={chooseGenre} />
      </div>

      {/* Each page loads itself, so "Show more" simply adds another one. */}
      <div className={styles.grid}>
        {Array.from({ length: pageCount }, (_, i) => (
          <PickPage key={`${genre ?? 'all'}-${i}`} section={section} genre={genre} offset={i * PAGE_SIZE} />
        ))}
      </div>

      <div className={styles.more}>
        <Button onClick={() => setPageCount(pageCount + 1)}>Show more</Button>
      </div>

      <div className={styles.dock}>
        <div className={styles.progress}>
          <p className={styles.progressText}>
            {unlocked ? `${likes} liked. Your picks are ready.` : `${likes} of ${PICKS_UNLOCK_AT} liked`}
          </p>
          <div
            className={styles.bar}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={PICKS_UNLOCK_AT}
            aria-valuenow={Math.min(likes, PICKS_UNLOCK_AT)}
            aria-label="Liked so far"
          >
            <div className={styles.barFill} style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <Button variant={unlocked ? 'primary' : 'secondary'} to={section.paths.home}>
          {unlocked ? 'See my picks' : 'Skip for now'}
        </Button>
      </div>
    </div>
  );
}

function PickPage({ section, genre, offset }) {
  const query = useApiQuery(queries.popular({ section: section.key, genre, limit: PAGE_SIZE, offset }));

  if (query.loading) {
    return Array.from({ length: 12 }, (_, i) => <div key={i} className={styles.skeleton} />);
  }
  if (query.error) {
    return (
      <div className={styles.error}>
        <p>{query.error.message}</p>
        <Button size="sm" icon="refresh" onClick={query.reload}>
          Try again
        </Button>
      </div>
    );
  }
  return query.data.items.map((item) => <PickCard key={item.id} item={item} />);
}

function PickCard({ item }) {
  const { myRating, onLike } = useItemActions(item, { quiet: true }); // the frame, the tick and the counter say it
  const liked = myRating === 'like';

  return (
    <button
      type="button"
      className={styles.pick}
      aria-pressed={liked}
      aria-label={liked ? `Remove like from ${item.title}` : `Like ${item.title}`}
      onClick={onLike}
    >
      <span className={styles.posterWrap}>
        <Poster src={item.poster} title={item.title} alt={`Poster of ${item.title}`} />
        <span className={styles.check}>
          <Icon name={liked ? 'check' : 'plus'} size={16} strokeWidth={2.6} />
        </span>
      </span>
      <span className={styles.pickTitle}>{item.title}</span>
      <span className={styles.pickMeta}>{summaryLine(item)}</span>
    </button>
  );
}
