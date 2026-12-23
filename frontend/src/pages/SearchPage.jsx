import { useSearchParams } from 'react-router';
import { SearchField } from '../components/layout/SearchField.jsx';
import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FilterChips } from '../components/ui/FilterChips.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useProfile } from '../context/profile/ProfileContext.js';
import { MIN_QUERY_LENGTH } from '../domain/search.js';
import { applySearchFilters, DECADE_OPTIONS, normalizeFilters, SORT_OPTIONS } from '../domain/searchFilters.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePersistentState } from '../hooks/usePersistentState.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';
import styles from './Search.module.css';

const DEFAULT_FILTERS = { sort: 'match', decade: 'any' };

export function SearchPage() {
  const [params] = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const ready = query.length >= MIN_QUERY_LENGTH;
  const { profile } = useProfile();
  const results = useApiQuery(queries.search(query), { enabled: ready });
  // Sort and decade are remembered in localStorage, so they survive a refresh.
  const [savedFilters, setFilters] = usePersistentState('search-filters', DEFAULT_FILTERS);
  const filters = normalizeFilters(savedFilters);
  useDocumentTitle(ready ? `Search: ${query}` : 'Search');

  // Respect the Hide 18+ setting in search results too.
  const allowed = profile?.hideMature ? results.data?.filter((item) => !item.mature) : results.data;
  const items = allowed && applySearchFilters(allowed, filters);
  const filtered = filters.decade !== 'any';

  return (
    <div className={`container ${page.page}`}>
      <div className={page.header}>
        <SearchField key={query} initialQuery={query} variant="large" autoFocus={!ready} />
      </div>

      {!ready && (
        <StateMessage icon="search" title="Search for a movie, show or anime" message="Type at least 2 letters of the title." />
      )}

      {ready && (
        <div className={styles.filters}>
          <SegmentedControl
            label="Sort results"
            options={SORT_OPTIONS}
            value={filters.sort}
            onChange={(sort) => setFilters({ ...filters, sort })}
          />
          <FilterChips
            label="Filter by decade"
            options={DECADE_OPTIONS}
            value={filters.decade}
            onChange={(decade) => setFilters({ ...filters, decade })}
          />
        </div>
      )}

      {ready && results.loading && <MovieGrid loading />}
      {ready && results.error && <ErrorMessage error={results.error} onRetry={results.reload} />}

      {allowed && allowed.length === 0 && (
        <StateMessage
          icon="search"
          title={`No results for "${query}"`}
          message="Check the spelling, or try the movie's original title."
        />
      )}
      {allowed && allowed.length > 0 && items.length === 0 && (
        <StateMessage
          icon="search"
          title="No results in that decade"
          message={`"${query}" has ${allowed.length} results in other years.`}
          action={<Button onClick={() => setFilters({ ...filters, decade: 'any' })}>Show all years</Button>}
        />
      )}
      {items && items.length > 0 && (
        <>
          <p className={page.count} role="status">
            {filtered ? `${items.length} of ${allowed.length} results` : `${items.length} result${items.length === 1 ? '' : 's'}`}
          </p>
          <MovieGrid items={items} />
        </>
      )}
    </div>
  );
}
