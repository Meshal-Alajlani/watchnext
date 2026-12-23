import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';
import { MovieRow } from './MovieRow.jsx';

/** A row of the most popular titles of one genre in a section. A null genre means all of them. */
export function GenreRow({ section, genre, title }) {
  const query = useApiQuery(queries.popular({ section: section.key, genre, limit: 20 }));
  return <MovieRow title={title} items={query.data?.items} loading={query.loading} />;
}
