import { Fragment } from 'react';
import { Link } from 'react-router';
import { OpeningPoster } from '../../components/movie/OpeningPoster.jsx';
import { RateButtons } from '../../components/movie/RateButtons.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { FoldedText } from '../../components/ui/FoldedText.jsx';
import { Rating } from '../../components/ui/Rating.jsx';
import { useItemActions } from '../../context/library/useItemActions.js';
import { genreLabel } from '../../domain/genres.js';
import { seasonCount, seasonCountdown, seasonNews } from '../../domain/seasons.js';
import { mainSeriesName } from '../../domain/series.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import styles from './Movie.module.css';
import { StoryLines } from './MovieSkeleton.jsx';
import { WhereYouStopped } from './WhereYouStopped.jsx';

/**
 * The top of a title's page: what it is, the buttons, the story, and why it could be something for you.
 * loading: the item is only what a card knows, so there may be no story yet.
 */
export function MovieHeader({ item, similarLikes, loading }) {
  const actions = useItemActions(item);
  const [storyOpen, setStoryOpen] = usePlaceState('story', false); // going back brings the page back as tall as it was

  return (
    <header className={styles.top}>
      {item.poster && (
        <div className={styles.glow} aria-hidden="true">
          <div className={styles.backdrop} style={{ backgroundImage: `url("${item.poster}")` }} />
        </div>
      )}
      <div className={`container ${styles.layout}`}>
        <OpeningPoster item={item} opening alt={`${item.title} poster`} eager className={styles.poster} />
        <Heading item={item} />
        <div className={`${styles.body} ${item.seasons ? styles.withSeasons : ''}`}>
          <RateButtons {...actions} title={item.title} variant="bar" />
          <WhereYouStopped item={item} />
          {item.plot && (
            <FoldedText text={item.plot} open={storyOpen} onOpen={() => setStoryOpen(true)} className={styles.plot} />
          )}
          {loading && !item.plot && <StoryLines />}
          <SimilarLikes titles={similarLikes} />
          <Genres names={item.genres} />
          <OutsideLinks item={item} />
        </div>
      </div>
    </header>
  );
}

function Heading({ item }) {
  const series = mainSeriesName(item.series);
  const comingNext = item.seasons?.next && seasonNews(item.seasons);
  const countdown = seasonCountdown(item.seasons);

  return (
    <div className={styles.heading}>
      {series && <p className={styles.series}>{series}</p>}
      <h1 className={styles.title}>{item.title}</h1>
      <div className={styles.meta}>
        {item.year && <span>{item.year}</span>}
        {item.ageRating && <span className={`${styles.age} ${item.mature ? styles.ageMature : ''}`}>{item.ageRating}</span>}
        {item.kind === 'tv' && item.seasons?.count > 0 && <span>{seasonCount(item.seasons)}</span>}
        {item.runtime && <span>{item.runtime}</span>}
        <Rating value={item.imdbRating} />
      </div>
      {comingNext && (
        <p className={styles.news}>
          {comingNext}
          {countdown && <span className={styles.countdown}>{countdown}</span>}
        </p>
      )}
    </div>
  );
}

/** "Similar to Heat and Collateral, which you liked". Nothing when none of the closest titles is one of the user's likes. */
function SimilarLikes({ titles }) {
  if (titles.length === 0) return null;
  return (
    <p className={styles.similar}>
      Similar to{' '}
      {titles.map((title, i) => (
        <Fragment key={title.id}>
          {i > 0 && ' and '}
          <Link to={`/movie/${title.id}`}>{title.title}</Link>
        </Fragment>
      ))}
      , which you liked
    </p>
  );
}

function Genres({ names }) {
  if (names.length === 0) return null;
  return (
    <ul className={styles.genres} aria-label="Genres">
      {names.map((name) => (
        <li key={name}>{genreLabel(name)}</li>
      ))}
    </ul>
  );
}

function OutsideLinks({ item }) {
  const links = [
    { label: 'IMDb', href: item.imdbUrl },
    { label: 'Parents guide', href: item.parentsGuideUrl },
  ].filter((link) => link.href);
  if (links.length === 0) return null;

  return (
    <div className={styles.links}>
      {links.map((link) => (
        <Button key={link.label} variant="plain" size="sm" href={link.href} icon="externalLink">
          {link.label}
        </Button>
      ))}
    </div>
  );
}
