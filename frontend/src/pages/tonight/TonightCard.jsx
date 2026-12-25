import { useState } from 'react';
import { Link } from 'react-router';
import { OpeningPoster } from '../../components/movie/OpeningPoster.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { Rating } from '../../components/ui/Rating.jsx';
import { endTime, titleDetailsLine } from '../../domain/format.js';
import { seasonCount } from '../../domain/seasons.js';
import { useOpenTitle } from '../../hooks/useOpenTitle.js';
import styles from './Tonight.module.css';

/** How one title for tonight looks. pick, onAnother and onPrevious: from useTonight. */
export function TonightCard({ pick, onAnother, onPrevious }) {
  const { item, details } = pick;
  const { opening, link } = useOpenTitle(item);
  const [from, setFrom] = useState(null); // the side the title comes from; none for the first one
  const go = (side, change) => () => {
    setFrom(side);
    change();
  };
  const arrives = from ? `${styles.arrives} ${styles[from]}` : '';

  return (
    <article className={styles.card}>
      {item.poster && (
        <div key={item.id} className={styles.glow} style={{ backgroundImage: `url("${item.poster}")` }} aria-hidden="true" />
      )}
      <Link key={`poster-${item.id}`} {...link} className={`${styles.poster} ${arrives}`} tabIndex={-1} aria-hidden="true">
        <OpeningPoster item={item} opening={opening} eager />
      </Link>
      <div className={styles.about} aria-live="polite">
        <div key={item.id} className={arrives}>
          <h2 className={styles.title}>{item.title}</h2>
          <Facts item={item} details={details} />
          <p className={styles.reason}>
            <Icon name={pick.saved ? 'bookmark' : 'sparkles'} size={14} strokeWidth={2.4} />
            {reasonFor(pick)}
          </p>
        </div>
      </div>
      <p key={`story-${item.id}`} className={`${styles.story} ${arrives}`}>
        {details?.plot}
      </p>
      <div className={styles.actions}>
        {onAnother && (
          <div className={styles.choose}>
            <Button icon="chevronLeft" aria-label="Previous one" disabled={!onPrevious} onClick={go('left', () => onPrevious())} />
            <Button variant="primary" icon="refresh" onClick={go('right', onAnother)}>
              Another one
            </Button>
          </div>
        )}
        <Button {...link} icon="chevronRight">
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
  const seasons = item.kind === 'tv' && seasonCount(item.seasons);
  const end = item.kind === 'movie' && endTime(details?.runtime);
  return (
    <>
      <p className={styles.facts}>
        {[item.year, item.ageRating, seasons].filter(Boolean).join(' · ')}
        <Rating value={item.imdbRating} />
      </p>
      <p className={styles.length}>
        {details && titleDetailsLine(details)}
        {end && <span className={styles.end}>Start now, done by {end}</span>}
      </p>
    </>
  );
}

function reasonFor({ item, saved }) {
  if (saved) return 'On your watchlist';
  return item.because ? `Because you liked ${item.because.title}` : 'Picked for you';
}
