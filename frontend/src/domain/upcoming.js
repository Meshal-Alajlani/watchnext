// How the "Coming up" page groups its titles and what it says about them. Pure functions, so they're easy to test.
import { daysUntil, monthLabel } from './dates.js';
import { seasonName } from './seasons.js';

const SOON_DAYS = 7;

/**
 * Splits a list that is sorted by date into groups with a title: "Next 7 days", "January 2027", "No date yet".
 * @param {import('../services/api/MovieApi.js').UpcomingTitle[]} items
 * @returns {{title: string, items: object[]}[]}
 */
export function groupByTime(items, now = new Date()) {
  const groups = [];
  for (const item of items) {
    const title = groupTitle(item.coming.date, now);
    if (groups.at(-1)?.title !== title) groups.push({ title, items: [] });
    groups.at(-1).items.push(item);
  }
  return groups;
}

/** "Season 3", "Season 2 · next episode", "Movie" */
export function whatIsComing({ what, season }) {
  if (what === 'movie') return 'Movie';
  return what === 'episode' ? `${seasonName({ season })} · next episode` : seasonName({ season });
}

function groupTitle(date, now) {
  if (!date) return 'No date yet';
  return daysUntil(date, now) <= SOON_DAYS ? `Next ${SOON_DAYS} days` : monthLabel(date, 'long');
}
