import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { Poster } from '../../components/movie/Poster.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';
import styles from './Home.module.css';
import { TasteRow } from './TasteRow.jsx';

// One famous title of each section.
const EXAMPLES = [
  { title: { id: 'tt1375666', name: 'Inception' }, row: 'moreLikeThis' },
  { title: { id: 'tt0903747', name: 'Breaking Bad' }, row: 'shows' },
  { title: { id: 'tt2560140', name: 'Attack on Titan' }, row: 'moreAnime' },
];

/** The home page for visitors who aren't signed in. */
export function WelcomeHome() {
  const popular = useApiQuery(queries.popular({ limit: 24 }));
  const items = popular.data?.items ?? [];

  const scrollToExamples = () => document.getElementById('examples')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <>
      <section className={styles.welcome}>
        {/* Posters, or title cards when a poster image is missing. */}
        <div className={styles.mosaic} aria-hidden="true">
          {items.map((item) => (
            <Poster key={item.id} src={item.poster} title={item.title} />
          ))}
        </div>
        <div className={styles.shade} aria-hidden="true" />
        <div className={`container ${styles.welcomeContent}`}>
          <h1 className={styles.welcomeTitle}>
            Find what to
            <br />
            watch next.
          </h1>
          <p className={styles.welcomeText}>
            Like a few movies, shows or anime you love. WatchNext learned from millions of ratings what goes together, and
            finds your next one.
          </p>
          <div className={styles.actions}>
            <Button variant="primary" size="lg" to="/login?mode=signup">
              Get started
            </Button>
            <Button size="lg" onClick={scrollToExamples}>
              See examples
            </Button>
          </div>
        </div>
      </section>

      <div id="examples">
        {EXAMPLES.map((example) => (
          <TasteRow key={example.title.id} {...example} />
        ))}
        <MovieRow title="Popular movies" items={items} loading={popular.loading} />
      </div>
    </>
  );
}
