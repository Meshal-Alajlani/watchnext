import { latestSeason, seasonCount } from '../../domain/seasons.js';
import styles from './Movie.module.css';

const IN_ONE_ROW = 7; // more than this take two rows, as even as possible

/** The details, right under the story: people first, then seasons, language and awards. Columns on a large screen, a short list on a phone. */
export function MovieFacts({ item }) {
  const facts = factsOf(item);
  if (facts.length === 0) return null;
  const columns = facts.length > IN_ONE_ROW ? Math.ceil(facts.length / 2) : facts.length;
  return (
    <section className={`container ${styles.facts}`} style={{ '--columns': columns }} aria-label="Details">
      {facts.map((fact) => (
        <div key={fact.label} className={styles.fact}>
          <p className={styles.factLabel}>{fact.label}</p>
          <p className={styles.factValue}>{fact.value}</p>
        </div>
      ))}
    </section>
  );
}

function factsOf(item) {
  const { anime, seasons } = item;
  const episodes = seasons?.episodes || anime?.episodes;
  return [
    item.directors.length > 0 && {
      label: item.directors.length > 1 ? 'Directors' : 'Director',
      value: item.directors.join(', '),
    },
    item.writers.length > 0 && { label: 'Writers', value: item.writers.join(', ') },
    item.actors.length > 0 && { label: 'Cast', value: item.actors.join(', ') },
    anime?.otherTitle && anime.otherTitle !== item.title && { label: 'Also called', value: anime.otherTitle },
    seasons?.count > 0
      ? { label: 'Seasons', value: [seasonCount(seasons), episodes && `${episodes} episodes`].filter(Boolean).join(', ') }
      : episodes > 1 && { label: 'Episodes', value: String(episodes) },
    seasons?.count > 1 && { label: 'Latest season', value: latestSeason(seasons) },
    item.released && { label: 'Released', value: item.released },
    (item.language || item.country) && {
      label: 'Language and country',
      value: [item.language, item.country].filter(Boolean).join(' · '),
    },
    item.awards && { label: 'Awards', value: item.awards },
  ].filter(Boolean);
}
