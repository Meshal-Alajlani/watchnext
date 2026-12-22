import { ANIME_GENRES, GENRES } from './genres.js';

/**
 * The parts of the site that have their own taste and their own picks. The pages for picks, for
 * "What do you like?" and the recommendation rows work for any section: they only read this.
 * `key` is what the API calls the section. Keep in sync with Sections on the server.
 */
export const SECTIONS = Object.freeze({
  movies: {
    key: 'movies',
    noun: 'movie',
    paths: { home: '/', picks: '/picks', start: '/start' },
    genres: GENRES,
    start: 'Pick a few movies you love, and your home page fills with picks made for you.',
    unlocks: 'your home page fills with picks made for you',
  },
  anime: {
    key: 'anime',
    noun: 'anime',
    paths: { home: '/anime', picks: '/anime/picks', start: '/anime/start' },
    genres: ANIME_GENRES,
    start: 'Pick a few anime you love, series or films, and this page fills with picks made for you.',
    unlocks: 'your anime page fills with picks made for you',
  },
});

/** "movies", "anime" */
export function pluralOf(section) {
  return section.noun === 'anime' ? 'anime' : `${section.noun}s`;
}

/** How many of the user's likes count in this section. Liking an anime series says nothing about movies. */
export function likesIn(section, profile) {
  return profile?.sectionLikes?.[section.key] ?? profile?.likes ?? 0;
}
