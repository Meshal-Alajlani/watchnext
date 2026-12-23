import { useKeep } from '../../context/library/useKeep.js';
import { isWatching } from '../../domain/progress.js';
import { SECTIONS } from '../../domain/sections.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';

/**
 * The shows and anime the user is in the middle of, as { items, loading }. The home page has all of them, the TV and
 * anime pages their own.
 * One that was finished or given up leaves; one that was started on its own page is there after going back.
 */
export function useWatching(section) {
  const watching = useApiQuery(queries.watching(), { refreshOnReturn: true });
  const keep = useKeep();
  const isHome = section.key === SECTIONS.movies.key;

  const shows = (watching.data ?? []).filter((item) => isHome || item.section === section.key);
  return { items: keep(shows, (state, item) => isWatching(item.seasons, state)), loading: watching.loading };
}
