// The next episode of a show that stands out, so the user knows that something good is coming.
import { episodesIn, isWatching } from './progress.js';

const SOON = 10; // episodes; further away isn't news yet

/**
 * How many episodes away the next one of a show's best episodes is, and its rating: { away: 4, rating: 9.8 }. 0 is the
 * one the user is on. Null when there is none soon, or when they aren't in the middle of the show.
 */
export function nextBest({ seasons, bestEpisodes = [] }, place) {
  if (!seasons || place.myEpisode === null || !isWatching(seasons, place)) return null;
  for (const { season, episode, rating } of bestEpisodes) {
    const away = episodesBefore(seasons, season) + episode - (episodesBefore(seasons, place.mySeason) + place.myEpisode);
    if (away >= 0) return away <= SOON ? { away, rating } : null;
  }
  return null;
}

/** "One of its best episodes is 4 away" */
export function nextBestLabel({ away }) {
  if (away === 0) return "You're on one of its best episodes";
  return `One of its best episodes is ${away === 1 ? 'next' : `${away} away`}`;
}

/** The same after a rating, for a small card: "★ 9.8 in 4 episodes" */
export function nextBestShort({ away }) {
  if (away === 0) return 'this episode';
  return away === 1 ? 'next episode' : `in ${away} episodes`;
}

function episodesBefore(seasons, season) {
  let episodes = 0;
  for (let earlier = 1; earlier < season; earlier++) episodes += episodesIn(seasons, earlier);
  return episodes;
}
