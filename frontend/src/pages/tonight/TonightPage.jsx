import { Button } from '../../components/ui/Button.jsx';
import { FilterChips } from '../../components/ui/FilterChips.jsx';
import { ErrorMessage, StateMessage } from '../../components/ui/StateMessage.jsx';
import { SECTIONS } from '../../domain/sections.js';
import { ANYTHING, TONIGHT_OPTIONS } from '../../domain/tonight.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { usePlaceState } from '../../hooks/usePlaceState.js';
import { useTonight } from '../../hooks/useTonight.js';
import page from '../Page.module.css';
import styles from './Tonight.module.css';
import { TonightCard, TonightSkeleton } from './TonightCard.jsx';

/** "Pick for tonight": one title at a time, for when you can't decide what to watch. */
export function TonightPage() {
  useDocumentTitle('Pick for tonight');
  const [choice, setChoice] = usePlaceState('choice', ANYTHING);
  const { loading, error, reload, pick, another, previous } = useTonight(choice);

  return (
    <div className={`container ${page.page} ${styles.wrap}`}>
      <header className={page.header}>
        <h1 className={page.title}>Tonight</h1>
        <p className={page.subtitle}>From your watchlist and your picks.</p>
      </header>
      <div className={styles.choices}>
        <FilterChips label="What to pick" options={TONIGHT_OPTIONS} value={choice} onChange={setChoice} />
      </div>
      {loading && <TonightSkeleton />}
      {!loading && error && <ErrorMessage error={error} onRetry={reload} />}
      {!loading && !error && (pick ? <TonightCard pick={pick} onAnother={another} onPrevious={previous} /> : <NothingToPick section={SECTIONS[choice]} />)}
    </div>
  );
}

/** section: undefined for all of them together. */
function NothingToPick({ section = SECTIONS.movies }) {
  return (
    <StateMessage
      icon="sparkles"
      title="Nothing to pick from yet"
      message={`Save a few ${section.plural} you want to watch, or like some you enjoyed.`}
      action={
        <Button variant="primary" to={section.paths.start}>
          Rate {section.plural}
        </Button>
      }
    />
  );
}
