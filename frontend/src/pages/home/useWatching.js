import { useStateOf } from '../../context/library/useStateOf.js';
import { isWatching } from '../../domain/progress.js';
import { SECTIONS } from '../../domain/sections.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';

/**
 * The shows and anime the user is in the middle of. The home page has all of them, the TV and anime pages their own.
 * One that was finished or given up leaves right away; one that was started on its own page is there after going back.
 */
export function useWatching(section) {
  const watching = useApiQuery(queries.watching(), { refreshOnReturn: true });
  const stateOf = useStateOf();
  const isHome = section.key === SECTIONS.movies.key;

  return (watching.data ?? []).filter(
    (item) => (isHome || item.section === section.key) && isWatching(item.seasons, stateOf(item).mySeason),
  );
}
