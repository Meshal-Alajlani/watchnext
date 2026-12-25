import { useSearchParams } from 'react-router';
import { GrowingGrid } from '../components/movie/GrowingGrid.jsx';
import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FilterChips } from '../components/ui/FilterChips.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useKeep } from '../context/library/useKeep.js';
import { sectionOptions } from '../domain/sectionFilter.js';
import { SECTIONS } from '../domain/sections.js';
import { arrange, readChoices, SORT_OPTIONS, toParams } from '../domain/watchlist.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { useTouchScreen } from '../hooks/useTouchScreen.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';

export function WatchlistPage() {
  useDocumentTitle('Watchlist');
  const keep = useKeep();
  const query = useApiQuery(queries.watchlist(), { refreshOnReturn: true });
  const [params, setParams] = useSearchParams();
  const choices = readChoices(params);
  const choose = (change) => setParams(toParams({ ...choices, ...change }), { replace: true });

  // Titles removed or rated on this page leave the list without reloading.
  const saved = keep(query.data, (state) => state.inWatchlist);

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>Watchlist</h1>
        <p className={page.subtitle}>Saved for later. Rate a title once you've seen it, and it leaves this list.</p>
      </header>
      {!query.error && saved?.length !== 0 && (
        <div className={page.toolbar}>
          <FilterChips
            label="What to show"
            options={sectionOptions(saved)}
            value={choices.section}
            onChange={(section) => choose({ section })}
          />
          <SegmentedControl label="Sort by" options={SORT_OPTIONS} value={choices.sort} onChange={(sort) => choose({ sort })} />
        </div>
      )}
      {query.loading && <MovieGrid loading />}
      {query.error && <ErrorMessage error={query.error} onRetry={query.reload} />}
      {saved && <SavedTitles key={choices.section} items={arrange(saved, choices)} section={SECTIONS[choices.section]} />}
    </div>
  );
}

/** One tab of the list. section: undefined for all of them together. */
function SavedTitles({ items, section }) {
  const touch = useTouchScreen();
  if (items.length > 0) return <GrowingGrid items={items} implied="saved" />;
  return (
    <StateMessage
      icon="bookmark"
      title={section ? `No ${section.plural} saved` : 'Your watchlist is empty'}
      message={
        touch ? 'Tap ••• on any poster, then Watchlist.' : `Click the bookmark on any ${section?.noun ?? 'movie, show or anime'} to save it here.`
      }
      action={
        <Button variant="primary" to={section?.paths.home ?? '/'}>
          Find {section?.plural ?? 'something to watch'}
        </Button>
      }
    />
  );
}
