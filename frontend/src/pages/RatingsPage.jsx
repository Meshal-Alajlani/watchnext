import { useSearchParams } from 'react-router';
import { GrowingGrid } from '../components/movie/GrowingGrid.jsx';
import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FilterChips } from '../components/ui/FilterChips.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useKeep } from '../context/library/useKeep.js';
import { LIKES, LIST_OPTIONS, readChoices, toParams } from '../domain/ratings.js';
import { inSection, sectionOptions } from '../domain/sectionFilter.js';
import { SECTIONS } from '../domain/sections.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';

export function RatingsPage() {
  useDocumentTitle('Your ratings');
  const keep = useKeep();
  const [params, setParams] = useSearchParams();
  const choices = readChoices(params);
  const choose = (change) => setParams(toParams({ ...choices, ...change }), { replace: true });
  const liked = choices.list === LIKES;
  const rating = liked ? 'like' : 'dislike';
  const query = useApiQuery(queries.ratings(liked), { refreshOnReturn: true });

  const rated = keep(query.data, (state) => state.myRating === rating); // what is rated again on this page leaves the list
  const items = rated && inSection(rated, choices.section);

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>Your ratings</h1>
        <p className={page.subtitle}>Everything you rated. Change your mind any time.</p>
      </header>
      <div className={page.toolbar}>
        <FilterChips
          label="What to show"
          options={sectionOptions(rated)}
          value={choices.section}
          onChange={(section) => choose({ section })}
        />
        <SegmentedControl label="Which ratings" options={LIST_OPTIONS} value={choices.list} onChange={(list) => choose({ list })} />
      </div>
      {query.loading && <MovieGrid loading />}
      {query.error && <ErrorMessage error={query.error} onRetry={query.reload} />}
      {items?.length === 0 && (liked ? <NoLikes section={SECTIONS[choices.section]} /> : <NoDislikes />)}
      {items?.length > 0 && <GrowingGrid key={`${choices.list} ${choices.section}`} items={items} implied={rating} />}
    </div>
  );
}

/** section: undefined for all of them together. */
function NoLikes({ section = SECTIONS.movies }) {
  return (
    <StateMessage
      icon="thumbUp"
      title="No likes here yet"
      message="Like something you enjoyed, and WatchNext learns your taste."
      action={
        <Button variant="primary" to={section.paths.start}>
          Rate {section.plural}
        </Button>
      }
    />
  );
}

function NoDislikes() {
  return (
    <StateMessage
      icon="thumbDown"
      title={'Nothing marked "not for me"'}
      message="What you mark shows up here, and is never suggested again."
    />
  );
}
