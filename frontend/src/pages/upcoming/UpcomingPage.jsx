import { Button } from '../../components/ui/Button.jsx';
import { ErrorMessage, StateMessage } from '../../components/ui/StateMessage.jsx';
import { SECTIONS } from '../../domain/sections.js';
import { groupByTime } from '../../domain/upcoming.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { queries } from '../../services/cache/queries.js';
import page from '../Page.module.css';
import styles from './Upcoming.module.css';
import { UpcomingCard } from './UpcomingCard.jsx';

/** "Coming up": what's next for the titles the user liked or saved, soonest first. */
export function UpcomingPage() {
  useDocumentTitle('Coming up');
  const { data, loading, error, reload } = useApiQuery(queries.upcoming(), { refreshOnReturn: true });

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>Coming up</h1>
        <p className={page.subtitle}>New seasons, episodes and movies, from the titles you liked or saved.</p>
      </header>
      {loading && <UpcomingSkeleton />}
      {error && <ErrorMessage error={error} onRetry={reload} />}
      {data?.length === 0 && <NothingComing />}
      {data && groupByTime(data).map((group) => <UpcomingGroup key={group.title} {...group} />)}
    </div>
  );
}

function UpcomingGroup({ title, items }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.groupTitle}>{title}</h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id}>
            <UpcomingCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function UpcomingSkeleton() {
  return (
    <div className={styles.list} aria-busy="true" aria-label="Loading the dates">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={styles.skeleton} />
      ))}
    </div>
  );
}

function NothingComing() {
  const { plural, paths } = SECTIONS.tv;
  return (
    <StateMessage
      icon="calendar"
      title="Nothing coming up yet"
      message="Like or save shows, anime and movies. When one of them has something new coming, its date is here."
      action={
        <Button variant="primary" to={paths.home}>
          Browse {plural}
        </Button>
      }
    />
  );
}
