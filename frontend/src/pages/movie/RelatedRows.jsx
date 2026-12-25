import { MovieRow } from '../../components/movie/MovieRow.jsx';
import { useWithoutKnown } from '../../context/library/useWithoutKnown.js';

/** The rows under a title: its series, its director and what is like it. Suggestions drop anything rated or saved, also on this page. */
export function RelatedRows({ item, related }) {
  const withoutKnown = useWithoutKnown();

  return (
    <>
      <MovieRow title="The rest of the series" items={inWatchOrder(related)} note="place" />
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

/** The films of the series, first to last. Rated ones stay, because this is an order and not a suggestion. The API lists earlier films closest first. */
function inWatchOrder({ earlier, next }) {
  return [
    ...earlier.map((film) => ({ ...film, place: 'Before this one' })).reverse(),
    ...next.map((film) => ({ ...film, place: 'After this one' })),
  ];
}
