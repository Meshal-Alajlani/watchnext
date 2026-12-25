// Small text helpers shared by several components.
import { seasonCount } from './seasons.js';

const NO_RATING = /^(not rated|unrated)$/i;

/** What a card says about a title, the most useful first: 2013, 18+, 4 seasons. A title's own page has the exact age rating. */
export function cardFacts(item) {
  const age = NO_RATING.test(item.ageRating ?? '') ? null : item.ageRating;
  return [
    { text: item.year },
    { text: item.mature ? '18+' : age, mature: item.mature },
    { text: item.kind === 'tv' && (seasonCount(item.seasons) ?? 'Series') },
  ].filter(({ text }) => text);
}

/** What only the details know: "152 min · Crime, Drama, Thriller", "49 min episodes · Drama" */
export function titleDetailsLine({ kind, runtime, genres }) {
  const length = runtime && kind === 'tv' ? `${runtime} episodes` : runtime;
  return [length, genres.slice(0, 3).join(', ')].filter(Boolean).join(' · ');
}

/** The best name to greet someone with. */
export function displayNameOf(profile, user) {
  return profile?.displayName || user?.name || user?.email?.split('@')[0] || 'there';
}

export function firstName(name) {
  return name.trim().split(/\s+/)[0];
}

export function initialOf(name) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/** When a movie of "119 min" is over if it starts now: "10:52 PM". Null when its length isn't known. */
export function endTime(runtime, now = new Date()) {
  const minutes = Number(/^(\d+) min$/.exec(runtime ?? '')?.[1]);
  if (!minutes) return null;
  const end = new Date(now.getTime() + minutes * 60_000);
  return end.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s/, '\u00a0'); // stays on one line
}

/** "12 movies", "1 movie" */
export function countLabel(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
