import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useStateOf } from '../context/library/useStateOf.js';
import { countLabel } from '../domain/format.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';

export function WatchlistPage() {
  useDocumentTitle('Watchlist');
  const stateOf = useStateOf();
  const query = useApiQuery(queries.watchlist(), { refreshOnReturn: true });

  // Hide movies removed on this page right away, without reloading.
  const items = query.data?.filter((item) => stateOf(item).inWatchlist);

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>Watchlist</h1>
        <p className={page.subtitle}>Everything you saved for later.</p>
      </header>
      {query.loading && <MovieGrid loading />}
      {query.error && <ErrorMessage error={query.error} onRetry={query.reload} />}
      {items && items.length === 0 && (
        <StateMessage
          icon="bookmark"
          title="Your watchlist is empty"
          message="Tap the bookmark on any movie to save it here."
          action={
            <Button variant="primary" to="/">
              Find movies
            </Button>
          }
        />
      )}
      {items && items.length > 0 && (
        <>
          <p className={page.count}>{countLabel(items.length, 'title')}</p>
          <MovieGrid items={items} />
        </>
      )}
    </div>
  );
}
