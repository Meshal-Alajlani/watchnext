import { useState } from 'react';
import { Link } from 'react-router';
import { Poster } from '../../components/movie/Poster.jsx';
import { RateButtons } from '../../components/movie/RateButtons.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EdgeArrow } from '../../components/ui/EdgeArrow.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { useItemActions } from '../../context/library/useItemActions.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import { useSwipe } from '../../hooks/useSwipe.js';
import { queries } from '../../services/cache/queries.js';
import styles from './Home.module.css';

/**
 * The big "Top picks for you" card: one pick at a time. Arrows on its edges, a swipe or the arrow keys go to the
 * next one, and the small posters (dots where they don't fit) jump to any of them. Rating a pick removes it from
 * `items`, so the next one slides in.
 * moreTo: the page with all the picks.
 */
export function HomeHero({ items, moreTo }) {
  const [index, setIndex] = usePlaceState('top-pick', 0);
  const [back, setBack] = useState(false);
  const count = items.length;
  const position = Math.min(index, count - 1); // stays valid when a rated pick leaves the list
  const item = items[position];

  const show = (next, backwards = next < position) => {
    setIndex(next);
    setBack(backwards);
  };
  // After the last pick comes the first one again.
  const go = (step) => count > 1 && show((position + step + count) % count, step < 0);
  const swipe = useSwipe(go);
  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') go(1);
    if (event.key === 'ArrowLeft') go(-1);
  };

  return (
    <section
      className={`container ${styles.heroWrap}`}
      aria-roledescription="carousel"
      aria-label="Top picks for you"
      onKeyDown={onKeyDown}
    >
      {/* The pick's colors shine onto the page around the card. */}
      {item.poster && (
        <div key={`glow-${item.id}`} className={styles.heroGlow} style={{ backgroundImage: `url("${item.poster}")` }} aria-hidden="true" />
      )}
      <div className={`${styles.hero} ${back ? styles.heroBack : ''}`} {...swipe}>
        {/* Keyed parts re-mount when the pick changes, which replays their fade-in. */}
        {item.poster && (
          <div
            key={`backdrop-${item.id}`}
            className={styles.heroBackdrop}
            style={{ backgroundImage: `url("${item.poster}")` }}
            aria-hidden="true"
          />
        )}
        <Link key={`poster-${item.id}`} to={`/movie/${item.id}`} className={styles.heroPoster} aria-label={item.title}>
          <Poster src={item.poster} title={item.title} alt={`Poster of ${item.title}`} eager />
        </Link>

        <div className={styles.heroInfo}>
          <div className={styles.heroTop}>
            <p className={styles.heroEyebrow} aria-live="polite">
              <Icon name="sparkles" size={16} />
              {count > 1 ? `Top pick ${position + 1} of ${count}` : 'Top pick for you'}
            </p>
            <div className={styles.heroNav}>
              {count > 1 && (
                <div className={styles.dots}>
                  {items.map((pick, i) => (
                    <button
                      key={pick.id}
                      type="button"
                      className={styles.dot}
                      onClick={() => show(i)}
                      aria-label={`Pick ${i + 1}: ${pick.title}`}
                      aria-current={i === position}
                    >
                      <span className={`${styles.dotMark} ${i === position ? styles.dotActive : ''}`} />
                    </button>
                  ))}
                </div>
              )}
              <Button variant="secondary" size="sm" to={moreTo}>
                See all
              </Button>
            </div>
          </div>
          <div className={styles.heroMain}>
            <HeroDetails key={item.id} item={item} />
            {count > 1 && (
              <div className={styles.heroChoices}>
                {items.map((pick, i) => (
                  <button
                    key={pick.id}
                    type="button"
                    className={styles.heroChoice}
                    onClick={() => show(i)}
                    aria-label={`Show ${pick.title}`}
                    aria-current={i === position}
                  >
                    <Poster src={pick.poster} title={pick.title} eager />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Outside the card, because the card cuts off everything past its edges. */}
      {count > 1 && (
        <>
          <EdgeArrow side="left" label="Previous pick" onClick={() => go(-1)} />
          <EdgeArrow side="right" label="Next pick" onClick={() => go(1)} />
        </>
      )}
    </section>
  );
}

function HeroDetails({ item }) {
  const actions = useItemActions(item);
  // The first picks come with their plot. One that moved up after rating another doesn't, so it's asked for.
  const details = useApiQuery(queries.title(item.id), { enabled: !item.plot });
  const full = item.plot ? item : details.data?.item;
  const meta = [item.year, item.ageRating, full?.runtime].filter(Boolean);

  return (
    <div className={styles.heroDetails}>
      <h2 className={styles.heroTitle}>{item.title}</h2>
      <p className={styles.heroMeta}>
        {meta.join(' · ')}
        {full?.imdbRating && (
          <span className={styles.heroRating}>
            <Icon name="star" size={14} filled /> {full.imdbRating.toFixed(1)}
          </span>
        )}
      </p>
      {full?.plot && <p className={styles.heroPlot}>{full.plot}</p>}
      {item.because && (
        <p className={styles.because}>
          Because you liked <Link to={`/movie/${item.because.id}`}>{item.because.title}</Link>
        </p>
      )}
      <div className={styles.heroActions}>
        <RateButtons {...actions} title={item.title} variant="pills" />
        <Button variant="plain" to={`/movie/${item.id}`} icon="chevronRight">
          Details
        </Button>
      </div>
    </div>
  );
}
