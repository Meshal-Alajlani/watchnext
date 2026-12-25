import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { MovieGrid } from '../../components/movie/MovieGrid.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { FilterChips } from '../../components/ui/FilterChips.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { ErrorMessage, StateMessage } from '../../components/ui/StateMessage.jsx';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { useServices } from '../../context/services/ServicesContext.js';
import { countLabel } from '../../domain/format.js';
import { searchPath, withoutYear } from '../../domain/search.js';
import { applySearchFilters, DECADE_OPTIONS, readFilters, SORT_OPTIONS, toParams } from '../../domain/searchFilters.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { queries } from '../../services/cache/queries.js';
import page from '../Page.module.css';
import styles from './Search.module.css';

/** What was found, with a choice of order and years. */
export function SearchResults({ query }) {
  useDocumentTitle(`Search: ${query}`);
  const { searches } = useServices();
  const { profile } = useProfile();
  const { data, loading, error, reload } = useApiQuery(queries.search(query));
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const choose = (change) => setParams({ q: query, ...toParams({ ...filters, ...change }) }, { replace: true });

  const found = data?.length > 0;
  useEffect(() => {
    if (found) searches.add(query);
  }, [searches, found, query]);

  // Respect the Hide 18+ setting in search results too.
  const allowed = profile?.hideMature ? data?.filter((item) => !item.mature) : data;
  const items = allowed && applySearchFilters(allowed, filters);

  return (
    <>
      {allowed?.length !== 0 && !error && <h1 className="sr-only">Results for "{query}"</h1>}
      {allowed?.length !== 0 && !error && (
        <div className={styles.filters}>
          <SegmentedControl label="Sort results" options={SORT_OPTIONS} value={filters.sort} onChange={(sort) => choose({ sort })} />
          <FilterChips
            label="Filter by decade"
            options={DECADE_OPTIONS}
            value={filters.decade}
            onChange={(decade) => choose({ decade })}
          />
        </div>
      )}
      {loading && <MovieGrid loading />}
      {error && <ErrorMessage level={1} error={error} onRetry={reload} />}
      {allowed?.length === 0 && <NothingFound query={query} />}
      {allowed?.length > 0 && items.length === 0 && (
        <StateMessage
          icon="search"
          title="No results in those years"
          message={`"${query}" has ${countLabel(allowed.length, 'result')} in other years.`}
          action={<Button onClick={() => choose({ decade: 'any' })}>Show all years</Button>}
        />
      )}
      {items?.length > 0 && (
        <>
          <p className={page.count} role="status">
            {items.length < allowed.length ? `${items.length} of ${allowed.length} results` : countLabel(items.length, 'result')}
          </p>
          <MovieGrid items={items} />
        </>
      )}
    </>
  );
}

function NothingFound({ query }) {
  const shorter = withoutYear(query);
  return (
    <StateMessage
      level={1}
      icon="search"
      title={`No results for "${query}"`}
      message="Search looks at titles, not people. Check the spelling, or try the original title."
      action={shorter ? <Button to={searchPath(shorter)}>Search "{shorter}"</Button> : <Button to="/search">Browse by genre</Button>}
    />
  );
}
