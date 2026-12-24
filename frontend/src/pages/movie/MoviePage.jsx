import { useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { Button } from '../../components/ui/Button.jsx';
import { ErrorMessage, StateMessage } from '../../components/ui/StateMessage.jsx';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { useNoDoubleTap } from '../../hooks/useNoDoubleTap.js';
import { queries } from '../../services/cache/queries.js';
import { EpisodeRatings } from './EpisodeRatings.jsx';
import styles from './Movie.module.css';
import { MovieFacts } from './MovieFacts.jsx';
import { MovieHeader } from './MovieHeader.jsx';
import { MovieSkeleton } from './MovieSkeleton.jsx';
import { RelatedRows } from './RelatedRows.jsx';

const NOT_ON_CARDS = { genres: [], series: [], directors: [], writers: [], actors: [] };

/** A title's page. A new title is a new page, also when it's opened from another title. */
export function MoviePage() {
  const { id } = useParams();
  return <TitlePage key={id} id={id} />;
}

/** The card that opened the page (see useOpenTitle) knows the poster, the name and the buttons, so those are there at once. */
function TitlePage({ id }) {
  const card = useLocation().state?.card;
  const ignoreDoubleTap = useNoDoubleTap();
  const query = useApiQuery(queries.title(id));
  const [late] = useState(query.loading); // what the card didn't know fades in
  const item = query.data?.item ?? (card?.id === id ? { ...NOT_ON_CARDS, ...card } : null);
  useDocumentTitle(query.error ? 'Title not found' : item?.title);

  if (query.error) return <NoTitle error={query.error} onRetry={query.reload} />;
  if (!item) return <MovieSkeleton />;

  return (
    <article aria-busy={query.loading} onClickCapture={ignoreDoubleTap}>
      <MovieHeader item={item} similarLikes={query.data?.related.similarLikes ?? []} loading={query.loading} />
      {query.data && (
        <div className={late ? styles.late : undefined}>
          <MovieFacts item={item} />
          {item.episodeRatings?.length > 0 && <EpisodeRatings item={item} />}
          <RelatedRows item={item} related={query.data.related} />
        </div>
      )}
    </article>
  );
}

function NoTitle({ error, onRetry }) {
  return (
    <div className="container">
      {error.status === 404 || error.status === 400 ? (
        <StateMessage
          level={1}
          title="We couldn't find that title"
          message="The link may be wrong, or it isn't in our catalog."
          action={
            <Button variant="primary" to="/">
              Go home
            </Button>
          }
        />
      ) : (
        <ErrorMessage level={1} error={error} onRetry={onRetry} />
      )}
    </div>
  );
}
