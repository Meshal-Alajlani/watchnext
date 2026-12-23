import { useParams } from 'react-router';
import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorMessage, StateMessage } from '../../components/ui/StateMessage.jsx';
import { useWithoutKnown } from '../../context/library/useWithoutKnown.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { queries } from '../../services/cache/queries.js';
import styles from './Movie.module.css';
import { MovieFacts } from './MovieFacts.jsx';
import { MovieHeader } from './MovieHeader.jsx';
import { MovieSkeleton } from './MovieSkeleton.jsx';

export function MoviePage() {
  const { id } = useParams();
  const query = useApiQuery(queries.title(id));
  const withoutKnown = useWithoutKnown();
  useDocumentTitle(query.data?.item.title);

  if (query.loading) return <MovieSkeleton />;
  if (query.error) {
    return (
      <div className="container">
        {query.error.status === 404 || query.error.status === 400 ? (
          <StateMessage
            title="We couldn't find that title"
            message="The link may be wrong, or it isn't in our catalog."
            action={
              <Button variant="primary" to="/">
                Go home
              </Button>
            }
          />
        ) : (
          <ErrorMessage error={query.error} onRetry={query.reload} />
        )}
      </div>
    );
  }

  const { item, related } = query.data;

  return (
    <article className={styles.page}>
      <MovieHeader key={item.id} item={item} similarLikes={related.similarLikes} />
      <MovieFacts item={item} />
      {/* Series rows show the order of the series, so rated films stay. The API lists earlier films closest first. */}
      <MovieRow title="Earlier in the series" items={[...related.earlier].reverse()} />
      <MovieRow title="Next in the series" items={related.next} />
      {/* Suggestions drop anything rated or saved, including on this page. */}
      {item.directors.length > 0 && (
        <MovieRow
          title={`More from ${item.directors[0]}`}
          items={withoutKnown(related.sameDirector)}
          size={related.sameDirector.length}
        />
      )}
      <MovieRow title="More like this" items={withoutKnown(related.moreLikeThis)} size={related.moreLikeThis.length} />
      <MovieRow title="Shows like this" items={withoutKnown(related.shows)} size={related.shows.length} />
      {/* Filled for anime only. The story row shows the watch order, so rated ones stay. */}
      <MovieRow title="More from this story" items={related.sameStory} />
      <MovieRow title="Anime like this" items={withoutKnown(related.moreAnime)} size={related.moreAnime.length} />
    </article>
  );
}
