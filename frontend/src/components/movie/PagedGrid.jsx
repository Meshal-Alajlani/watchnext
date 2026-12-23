import { useColumns } from '../../hooks/useColumns.js';
import { usePagedQuery } from '../../hooks/usePagedQuery.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import { Button } from '../ui/Button.jsx';
import { ErrorMessage } from '../ui/StateMessage.jsx';
import { MovieGrid } from './MovieGrid.jsx';
import styles from './PagedGrid.module.css';

/**
 * A MovieGrid for a list that the API gives page by page, with "Show more". pageAt: see usePagedQuery.
 * arrange: leaves titles out of the loaded ones. empty: shown instead of a list without titles. end: after its last page.
 */
export function PagedGrid({ pageAt, arrange = (items) => items, note, empty, end }) {
  const columns = useColumns();
  const [pagesShown, rememberPages] = usePlaceState('pages', 1); // so going back brings the whole list back
  const list = usePagedQuery(pageAt, { initialPages: pagesShown });

  if (list.ended && list.items.length === 0) return empty;

  const items = arrange(list.items);
  // While there is more to show, only full lines are shown; the rest comes first after "Show more".
  const fullLines = items.length - (items.length % columns);
  const shown = list.ended || list.loading || list.error || fullLines === 0 ? items : items.slice(0, fullLines);

  const showMore = () => {
    list.loadMore();
    rememberPages(list.pageCount + 1);
  };

  return (
    <>
      <MovieGrid items={shown} loading={list.loading} note={note} />
      {list.error && <ErrorMessage error={list.error} onRetry={list.retry} />}
      <div className={styles.footer}>
        {!list.ended && !list.loading && !list.error && <Button onClick={showMore}>Show more</Button>}
        {list.ended && list.pageCount > 1 && <p className={styles.end}>{end}</p>}
      </div>
    </>
  );
}
