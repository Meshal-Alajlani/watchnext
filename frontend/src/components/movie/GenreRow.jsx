import { useApiQuery } from '../../hooks/useApiQuery.js';
import { MovieRow } from './MovieRow.jsx';

/** A row of the most popular movies or anime of one genre. A null genre means all of them. */
export function GenreRow({ section, genre, title }) {
  const query = useApiQuery(
    (api, signal) => api.popular({ section: section.key, genre, limit: 20 }, { signal }),
    [section.key, genre],
  );
  return <MovieRow title={title} items={query.data?.items} loading={query.loading} />;
}
