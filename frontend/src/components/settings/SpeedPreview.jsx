import { useApiQuery } from '../../hooks/useApiQuery.js';
import { SECTIONS } from '../../domain/sections.js';
import { queries } from '../../services/cache/queries.js';
import { Poster } from '../movie/Poster.jsx';
import { Rating } from '../ui/Rating.jsx';
import styles from './SpeedPreview.module.css';

const SHOWN = 6; // posters in the row

/**
 * A row of titles and the page of each one, very small. The theme plays its way to open a title with them when this is
 * pressed: it sets data-page to "new" to show the page with data-open, and brings the poster that belongs in its .place.
 */
export function SpeedPreview() {
  const { data } = useApiQuery(queries.feed(SECTIONS.movies.key)); // the picks of the home page, which are often kept
  const items = titlesIn(data);

  return (
    <button type="button" className={styles.preview} aria-label="Play the animation">
      <span className={styles.list} aria-hidden="true">
        <span className={styles.heading}>{SECTIONS.movies.picksTitle}</span>
        <span className={styles.row}>
          {items.map((item) => (
            <Poster key={item.id} src={item.poster} title={item.title} className={styles.poster} eager />
          ))}
        </span>
      </span>
      {items.map((item) => (
        <span key={item.id} className={styles.page} aria-hidden="true">
          <span className={styles.place} />
          <span className={styles.text}>
            <span className={styles.title}>{item.title}</span>
            <span className={styles.facts}>
              {item.year}
              <Rating value={item.imdbRating} />
            </span>
            <span className={styles.line} />
            <span className={styles.line} />
            <span className={styles.line} />
          </span>
        </span>
      ))}
    </button>
  );
}

function titlesIn(feed) {
  const items = (feed?.rows ?? []).flatMap((row) => row.items).filter((item) => item.poster);
  return [...new Map(items.map((item) => [item.id, item])).values()].slice(0, SHOWN);
}
