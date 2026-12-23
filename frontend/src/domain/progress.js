// Where the user stopped in a show or an anime. `mySeason` is the season they are on: null when they aren't watching
// it, and one more than the last season that is out when they have seen everything. So a new season brings the show back.
import { seasonName } from './seasons.js';

/** Shows that only count years, and the ones that aren't out yet, have no seasons to choose from. */
export function hasSeasonsToChoose(seasons) {
  return Boolean(seasons?.count && seasons.latest);
}

/** What the user can choose, in order: [{ season: null, label: 'Not watching' }, { season: 1, label: 'Season 1' }, ...] */
export function seasonChoices({ latest }) {
  const out = Array.from({ length: latest.season }, (_, i) => ({ season: i + 1, label: seasonName({ season: i + 1 }) }));
  return [{ season: null, label: 'Not watching' }, ...out, { season: latest.season + 1, label: 'Seen everything' }];
}

/** The place of the choice that fits mySeason. A season past the last one means the same as "Seen everything". */
export function indexOfSeason(choices, mySeason) {
  const index = choices.findIndex(({ season }) => season === mySeason);
  return index === -1 ? choices.length - 1 : index;
}

/** Whether there is something left to watch. */
export function isWatching(seasons, mySeason) {
  return mySeason !== null && hasSeasonsToChoose(seasons) && mySeason <= seasons.latest.season;
}

/** For a card: "On season 3 of 4" */
export function whereIStopped(seasons, mySeason) {
  return `On season ${mySeason} of ${seasons.latest.season}`;
}

/** What to tell the user after a change. */
export function progressMessage(seasons, mySeason) {
  if (mySeason === null) return 'Not in "Continue watching" anymore';
  if (isWatching(seasons, mySeason)) return `${seasonName({ season: mySeason })} is in "Continue watching"`;
  return 'Seen everything. A new season brings it back';
}
