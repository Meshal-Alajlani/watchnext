import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';

/**
 * What somebody who likes one famous title would get. For visitors who haven't liked anything yet: these are the
 * model's real picks, so they show what the site does better than words.
 * title: { id, name }. row: which of the rows of its page has the picks (see MoviePage in MovieApi.js).
 */
export function TasteRow({ title, row }) {
  const { data, loading } = useApiQuery(queries.title(title.id));
  return <MovieRow title={`Liked ${title.name}? You'd get these`} items={data?.related[row]} loading={loading} />;
}
