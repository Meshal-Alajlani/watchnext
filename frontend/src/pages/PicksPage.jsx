import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useWithoutKnown } from '../context/library/useWithoutKnown.js';
import { oneOf } from '../domain/sections.js';
import { useColumns } from '../hooks/useColumns.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePagedQuery } from '../hooks/usePagedQuery.js';
import { usePlaceState } from '../hooks/usePlaceState.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';
import styles from './Picks.module.css';

const PAGE_SIZE = 24; // the API's maximum per request

/** "See all": everything the model picked for the user in one section, best match first, with "Show more". */
export function PicksPage({ section }) {
  useDocumentTitle(section.picksTitle);
  const columns = useColumns();
  const withoutKnown = useWithoutKnown();
  const [pagesShown, rememberPages] = usePlaceState('pages', 1); // so going back brings the whole list back
  const picks = usePagedQuery((offset) => queries.picks({ section: section.key, offset, limit: PAGE_SIZE }), {
    initialPages: pagesShown,
  });

  // Movies rated or saved on this page leave the list right away.
  const items = withoutKnown(picks.items);
  // While there is more to show, only full lines are shown; the rest comes first after "Show more".
  const fullLines = items.length - (items.length % columns);
  const shown = picks.ended || picks.loading || picks.error || fullLines === 0 ? items : items.slice(0, fullLines);

  const showMore = () => {
    picks.loadMore();
    rememberPages(picks.pageCount + 1);
  };

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>{section.picksTitle}</h1>
        <p className={page.subtitle}>
          Best match first. Rate or save {oneOf(section)} and it leaves this list.
        </p>
      </header>

      {picks.ended && picks.items.length === 0 ? (
        <StateMessage
          icon="sparkles"
          title="No picks yet"
          message={`Like a few ${section.plural} you enjoyed, and your picks show up here.`}
          action={
            <Button variant="primary" to={section.paths.start}>
              Rate {section.plural}
            </Button>
          }
        />
      ) : (
        <MovieGrid items={shown} loading={picks.loading} note="because" />
      )}
      {picks.error && <ErrorMessage error={picks.error} onRetry={picks.retry} />}

      <div className={styles.footer}>
        {!picks.ended && !picks.loading && !picks.error && <Button onClick={showMore}>Show more</Button>}
        {picks.ended && picks.items.length > PAGE_SIZE && (
          <p className={styles.end}>That's all for now. Rate more {section.plural} to get new picks.</p>
        )}
      </div>
    </div>
  );
}
