import { useColumns } from '../../hooks/useColumns.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import { Button } from '../ui/Button.jsx';
import { MovieGrid } from './MovieGrid.jsx';
import styles from './MovieGrid.module.css';

const STEP = 60; // cards

/** A MovieGrid for a long list that is loaded already: it shows the first part and grows with "Show more". */
export function GrowingGrid({ items, note }) {
  const columns = useColumns();
  const [steps, setSteps] = usePlaceState('steps', 1); // so going back brings the same part back
  const limit = Math.ceil((steps * STEP) / columns) * columns; // full lines only

  return (
    <>
      <MovieGrid items={items.slice(0, limit)} note={note} />
      {items.length > limit && (
        <div className={styles.more}>
          <Button onClick={() => setSteps(steps + 1)}>Show more</Button>
        </div>
      )}
    </>
  );
}
