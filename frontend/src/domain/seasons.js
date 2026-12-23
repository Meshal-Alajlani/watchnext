// Texts about the seasons of a show or an anime. `seasons` is the Seasons object of the API (see MovieApi.js), or null.

const AIRING_DAYS = 14; // the next episode is this close: the season is running right now
const COUNTDOWN_DAYS = 60;

/** "3 seasons", or null for endless shows that only count years */
export function seasonCount(seasons) {
  if (!seasons?.count) return null;
  return `${seasons.count} season${seasons.count === 1 ? '' : 's'}`;
}

/** What's new, in a few words: "Season 4 · Jan 9, 2027", "Airing now · Season 3", "Season 3 out · Jan 2026" */
export function seasonNews(seasons, now = new Date()) {
  const { next, latest } = seasons ?? {};
  if (next) {
    const name = seasonName(next);
    if (!next.date) return `${name} announced`;
    if (!next.continues) return `${name} · ${dayLabel(next.date)}`;
    return isSoon(next.date, now) ? `Airing now · ${name}` : `${name} continues · ${dayLabel(next.date)}`;
  }
  return latest?.date ? `${seasonName(latest)} out · ${monthLabel(latest.date)}` : null;
}

/** "Today", "Tomorrow", "In 18 days", or null when there is no date or it is far away */
export function seasonCountdown(seasons, now = new Date()) {
  if (!seasons?.next?.date) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((toDate(seasons.next.date) - today) / (24 * 60 * 60 * 1000)); // rounded: clocks change
  if (days < 0 || days > COUNTDOWN_DAYS) return null;
  if (days === 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

/** For the details page: "Season 3: The Culling Game, January 2026" */
export function latestSeason(seasons) {
  const { latest } = seasons ?? {};
  if (!latest) return null;
  return `${seasonName(latest)}${latest.name ? `: ${latest.name}` : ''}, ${monthLabel(latest.date, 'long')}`;
}

// A few shows number their seasons by year.
function seasonName({ season }) {
  return season > 1900 ? `${season} season` : `Season ${season}`;
}

function isSoon(date, now) {
  return toDate(date) - now < AIRING_DAYS * 24 * 60 * 60 * 1000;
}

function dayLabel(date) {
  return toDate(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function monthLabel(date, month = 'short') {
  return toDate(date).toLocaleDateString('en-US', { month, year: 'numeric' });
}

// "2027-01-09" as a day in the visitor's own time zone. new Date(text) would read it as UTC, a day off in some places.
function toDate(text) {
  const [year, month, day] = text.split('-').map(Number);
  return new Date(year, month - 1, day);
}
