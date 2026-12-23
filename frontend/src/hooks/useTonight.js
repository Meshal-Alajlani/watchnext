import { useEffect } from 'react';
import { useStateOf } from '../context/library/useStateOf.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { SECTIONS } from '../domain/sections.js';
import { isAllowed, isOut, lineUp, needsReleaseDate, wants } from '../domain/tonight.js';
import { queries } from '../services/cache/queries.js';
import { useApiQuery } from './useApiQuery.js';
import { usePlace } from './usePlace.js';
import { usePlaceState } from './usePlaceState.js';

const VISIT = Math.random(); // each visit to the site gets its own order
const NONE = [];

/**
 * Brings together the titles for "Pick for tonight" and remembers which ones were shown. The rules are in domain/tonight.js.
 * choice: a section's key, or ANYTHING.
 * pick: { item, saved, details }, or null when there is nothing to choose from. details: undefined until they are here.
 * another: shows the next one, or null when there is only one. previous: the one before, or null at the first.
 */
export function useTonight(choice) {
  const hideMature = Boolean(useProfile().profile?.hideMature);
  const stateOf = useStateOf();
  const watchlist = useApiQuery(queries.watchlist());
  const recommended = [
    useBestPicks(SECTIONS.movies, choice),
    useBestPicks(SECTIONS.tv, choice),
    useBestPicks(SECTIONS.anime, choice),
  ];
  const [shown, setShown] = usePlaceState('shown', NONE); // ids that "Another one" was tapped on
  const [notOut, setNotOut] = usePlaceState('not-out', NONE); // ids whose details say they aren't released yet
  const [round, setRound] = usePlaceState('round', 1);
  const seed = `${VISIT} ${usePlace()} ${round}`;

  const fits = (item) => stateOf(item).myRating === null && isAllowed(item, hideMature) && isOut(item) && !notOut.includes(item.id);
  const line = lineUp(
    {
      saved: (watchlist.data ?? NONE).filter((item) => wants(choice, item.section) && stateOf(item).inWatchlist && fits(item)),
      picks: recommended.map(({ data }) => (data?.items ?? NONE).filter(fits)),
    },
    seed,
  );
  const sources = [watchlist, ...recommended];
  const choosing = sources.some(({ loading }) => loading); // the order can still change
  const [current = line[0], next] = line.filter(({ item }) => !shown.includes(item.id));

  const details = useApiQuery(queries.title(current?.item.id), { enabled: Boolean(current) && !choosing });
  useApiQuery(queries.title(next?.item.id), { enabled: Boolean(next) && !choosing }); // ahead of time, so "Another one" is there at once
  const tooEarly = Boolean(details.data) && !isOut(details.data.item);
  useEffect(() => {
    if (tooEarly) setNotOut([...notOut, current.item.id]); // the next one takes its place
  });

  const nextPoster = next?.item.poster;
  useEffect(() => {
    if (nextPoster) new Image().src = nextPoster; // the browser keeps it
  }, [nextPoster]);

  // Right after starting again, the one before was in the order of the last round.
  const back = round > 1 && shown.length === 1 ? -1 : shown.findLastIndex((id) => line.some(({ item }) => item.id === id));
  const previous = () => setShown(shown.slice(0, back));

  const another = () => {
    const isLast = line.every(({ item }) => item.id === current.item.id || shown.includes(item.id));
    setShown(isLast ? [current.item.id] : [...shown, current.item.id]);
    if (isLast) setRound(round + 1); // everything was shown: start again, in another order
  };

  const failed = sources.filter(({ error }) => error);
  const nothingCame = sources.every(({ data }) => data === undefined);
  const checkingDate = Boolean(current) && details.loading && needsReleaseDate(current.item);

  return {
    loading: choosing || checkingDate || tooEarly,
    error: nothingCame ? (failed[0]?.error ?? null) : null, // when only one of them fails, the others are enough
    reload: () => failed.forEach(({ reload }) => reload()),
    pick: current ? { ...current, details: details.data?.item } : null,
    another: line.length > 1 ? another : null,
    previous: back >= 0 ? previous : null,
  };
}

/** The best matches of one section, when the choice asks for them. */
function useBestPicks(section, choice) {
  return useApiQuery(queries.picks({ section: section.key, offset: 0, limit: 24 }), { enabled: wants(choice, section.key) });
}
