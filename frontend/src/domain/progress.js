// Where the user stopped in a show or an anime. A place is { mySeason, myEpisode }: the episode they are on, so the ones
// before it are seen. myEpisode is null when they only said the season, and mySeason when they aren't watching it.
// Somebody who has seen everything is on the season after the last one, or on the next episode of a season that is still
// running. So whatever comes out next brings the show back.
import { seasonName } from './seasons.js';

export const NOT_WATCHING = { mySeason: null, myEpisode: null };

/** Shows that only count years, and the ones that aren't out yet, have no seasons to choose from. */
export function hasSeasonsToChoose(seasons) {
  return Boolean(seasons?.count && seasons.latest);
}

/** The numbers of the seasons that are out: [1, 2, 3] */
export function seasonNumbers(seasons) {
  return Array.from({ length: seasons.latest.season }, (_, i) => i + 1);
}

/** How many episodes of a season are out. 0 when nobody knows. */
export function episodesIn(seasons, season) {
  return seasons.perSeason?.[season - 1] ?? 0;
}

/** Whether there is something left to watch. */
export function isWatching(seasons, { mySeason, myEpisode }) {
  if (mySeason === null || !hasSeasonsToChoose(seasons)) return false;
  const last = seasons.latest.season;
  if (mySeason !== last || myEpisode === null) return mySeason <= last;
  return myEpisode <= episodesIn(seasons, last);
}

/** Whether every season so far is seen. Not when the last one is still running. */
export function hasFinished(seasons, { mySeason }) {
  return mySeason !== null && mySeason > seasons.latest.season;
}

/** Whether an episode lies before the place where the user is. */
export function isSeen({ mySeason, myEpisode }, season, episode) {
  if (mySeason === null) return false;
  return season < mySeason || (season === mySeason && episode < (myEpisode ?? 1));
}

/** The place of somebody who has seen all that is out. */
export function placeAfterAll({ latest, next, perSeason }) {
  return next?.continues && perSeason
    ? { mySeason: latest.season, myEpisode: perSeason[latest.season - 1] + 1 }
    : { mySeason: latest.season + 1, myEpisode: 1 };
}

/** The place after one more episode: the next one, the start of the next season, or the end. */
export function nextPlace(seasons, { mySeason, myEpisode }) {
  if (myEpisode < episodesIn(seasons, mySeason)) return { mySeason, myEpisode: myEpisode + 1 };
  if (mySeason >= seasons.latest.season) return placeAfterAll(seasons);
  return { mySeason: mySeason + 1, myEpisode: episodesIn(seasons, mySeason + 1) > 0 ? 1 : null };
}

/** Whether this change is the moment to ask "Did you like it?": all is seen now. Not after each new episode of a running season. */
export function hasJustSeenAll(seasons, before, after) {
  if (after.mySeason === null || isWatching(seasons, after)) return false;
  const next = before.myEpisode === null ? null : nextPlace(seasons, before);
  return hasFinished(seasons, after) || next?.mySeason !== after.mySeason || next.myEpisode !== after.myEpisode;
}

/** For the button that goes there. */
export function nextPlaceLabel(seasons, place) {
  const next = nextPlace(seasons, place);
  if (!isWatching(seasons, next)) return 'Seen it';
  return next.mySeason === place.mySeason ? 'Next episode' : 'Next season';
}

/** How much of the season is seen, from 0 to 1. */
export function seasonProgress(seasons, { mySeason, myEpisode }) {
  if (mySeason === null) return 0;
  const episodes = episodesIn(seasons, mySeason);
  if (!isWatching(seasons, { mySeason, myEpisode })) return 1;
  return episodes > 0 && myEpisode !== null ? Math.min(1, (myEpisode - 1) / episodes) : 0;
}

/** The season they are in as episodes: how many it has, and how many of them are seen. */
export function seasonParts(seasons, { mySeason, myEpisode }) {
  const count = episodesIn(seasons, mySeason);
  return { count, done: Math.min(count, (myEpisode ?? 1) - 1) };
}

/** In a few words: "Season 3 · Episode 5", "Seen everything" */
export function placeName(seasons, place) {
  const { mySeason, myEpisode } = place;
  if (mySeason === null) return 'Not watching';
  if (hasFinished(seasons, place)) return 'Seen everything';
  if (!isWatching(seasons, place)) return 'Up to date';
  const season = seasonName({ season: mySeason });
  return myEpisode === null ? season : `${season} · Episode ${myEpisode}`;
}

/**
 * For a card, in two short lines: ["Season 3 of 5", "Episode 5 of 13"]. The second is null when only the season is known,
 * and empty when they aren't in the middle of the show anymore: ["Seen everything", ""].
 */
export function placeLines(seasons, place) {
  if (!isWatching(seasons, place)) return [placeName(seasons, place), ''];
  const { mySeason, myEpisode } = place;
  const episodes = episodesIn(seasons, mySeason);
  const season = seasonName({ season: mySeason }) + outOf(seasons.latest.season);
  return [season, myEpisode === null ? null : `Episode ${myEpisode}${outOf(episodes)}`];
}

function outOf(total) {
  return total > 1 ? ` of ${total}` : '';
}

/** What to tell the user after a change. */
export function progressMessage(seasons, place) {
  if (place.mySeason === null) return 'Not in "Continue watching" anymore';
  if (hasFinished(seasons, place)) return 'Seen everything until a new season';
  if (!isWatching(seasons, place)) return `Up to date. Episode ${place.myEpisode} brings it back`;
  return `You're on ${placeName(seasons, place).toLowerCase().replace(' · ', ', ')}`;
}
