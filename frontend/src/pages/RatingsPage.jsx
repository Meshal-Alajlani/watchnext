import { useSearchParams } from 'react-router';
import { GrowingGrid } from '../components/movie/GrowingGrid.jsx';
import { MovieGrid } from '../components/movie/MovieGrid.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FilterChips } from '../components/ui/FilterChips.jsx';
import { ErrorMessage, StateMessage } from '../components/ui/StateMessage.jsx';
import { useKeep } from '../context/library/useKeep.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { useApiQuery } from '../hooks/useApiQuery.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { queries } from '../services/cache/queries.js';
import page from './Page.module.css';

export function RatingsPage() {
  useDocumentTitle('Your ratings');
  const keep = useKeep();
  const { profile } = useProfile();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'dislikes' ? 'dislikes' : 'likes';
  const wanted = tab === 'likes' ? 'like' : 'dislike';
  const query = useApiQuery(queries.ratings(tab === 'likes'), { refreshOnReturn: true });

  const items = keep(query.data, (state) => state.myRating === wanted); // what is rated again on this page leaves the list
  const changeTab = (value) => setParams(value === 'likes' ? {} : { tab: value }, { replace: true });

  return (
    <div className={`container ${page.page}`}>
      <header className={page.header}>
        <h1 className={page.title}>Your ratings</h1>
        <p className={page.subtitle}>Everything you rated. Change your mind any time.</p>
      </header>
      <div className={page.toolbar}>
        <FilterChips
          label="Which ratings"
          options={[
            { value: 'likes', label: 'Liked', count: profile?.likes },
            { value: 'dislikes', label: 'Not for me', count: profile?.dislikes },
          ]}
          value={tab}
          onChange={changeTab}
        />
      </div>
      {query.loading && <MovieGrid loading />}
      {query.error && <ErrorMessage error={query.error} onRetry={query.reload} />}
      {items && items.length === 0 && (
        <StateMessage
          icon={tab === 'likes' ? 'thumbUp' : 'thumbDown'}
          title={tab === 'likes' ? 'No likes yet' : 'Nothing here'}
          message={
            tab === 'likes'
              ? 'Like movies you enjoyed, and WatchNext learns your taste.'
              : 'Movies you mark "not for me" show up here and are never suggested.'
          }
          action={
            tab === 'likes' && (
              <Button variant="primary" to="/start">
                Rate movies
              </Button>
            )
          }
        />
      )}
      {items && items.length > 0 && <GrowingGrid key={tab} items={items} />}
    </div>
  );
}
