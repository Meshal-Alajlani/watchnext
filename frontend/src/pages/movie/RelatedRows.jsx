import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { useWithoutKnown } from '../../context/library/useWithoutKnown.js';

/** The rows under a title: its series, its director and what is like it. Suggestions drop anything rated or saved, also on this page. */
export function RelatedRows({ item, related }) {
  const withoutKnown = useWithoutKnown();

  return (
    <>
      {/* Series rows show the order of the series, so rated films stay. The API lists earlier films closest first. */}
      <MovieRow title="Earlier in the series" items={[...related.earlier].reverse()} />
      <MovieRow title="Next in the series" items={related.next} />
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
    </>
  );
}
