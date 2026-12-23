import { Link } from 'react-router';
import { Poster } from '../../components/movie/Poster.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { seasonCount } from '../../domain/seasons.js';
import styles from './Tonight.module.css';

/** How one title for tonight looks. pick and onAnother: from useTonight. */
export function TonightCard({ pick, onAnother }) {
  const { item, details } = pick;
  const address = `/movie/${item.id}`;

  return (
    <article className={styles.card}>
      {item.poster && (
        <div key={item.id} className={styles.glow} style={{ backgroundImage: `url("${item.poster}")` }} aria-hidden="true" />
      )}
      <Link key={`poster-${item.id}`} to={address} className={styles.poster} tabIndex={-1} aria-hidden="true">
        <Poster src={item.poster} title={item.title} eager />
      </Link>
      <div className={styles.about} aria-live="polite">
        <h2 className={styles.title}>{item.title}</h2>
        <Facts item={item} details={details} />
        <p className={styles.reason}>
          <Icon name={pick.saved ? 'bookmark' : 'sparkles'} size={14} strokeWidth={2.4} />
          {reasonFor(pick)}
        </p>
      </div>
      <p className={styles.story}>{details?.plot}</p>
      <div className={styles.actions}>
        {onAnother && (
          <Button variant="primary" icon="refresh" onClick={onAnother}>
            Another one
          </Button>
        )}
        <Button to={address} icon="chevronRight">
          Open its page
        </Button>
      </div>
    </article>
  );
}

/** The shape of the card while its title is being chosen. */
export function TonightSkeleton() {
  return (
    <div className={styles.card} aria-busy="true" aria-label="Choosing a title">
      <div className={`${styles.poster} ${styles.empty}`} />
    </div>
  );
}

function Facts({ item, details }) {
  const length = item.kind === 'tv' ? seasonCount(item.seasons) : details?.runtime;
  const rating = details?.imdbRating ?? item.imdbRating;
  return (
    <p className={styles.facts}>
      {[item.year, item.ageRating, length].filter(Boolean).join(' · ')}
      {rating && (
        <span className={styles.rating}>
          <Icon name="star" size={14} filled /> {rating.toFixed(1)}
        </span>
      )}
    </p>
  );
}

function reasonFor({ item, saved }) {
  if (saved) return 'On your watchlist';
  return item.because ? `Because you liked ${item.because.title}` : 'Picked for you';
}
