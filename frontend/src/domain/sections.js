import { ANIME_GENRES, GENRES, TV_GENRES } from './genres.js';

/**
 * The parts of the site that have their own taste and their own picks. The pages for picks, for
 * "What do you like?", the section page and the recommendation rows work for any section: they only read this.
 * `key` is what the API calls the section. Keep in sync with Sections on the server. `label` is its name on a tab.
 * `page` holds the texts of SectionPage; movies don't have it, because their page is the home page.
 */
export const SECTIONS = Object.freeze({
  movies: {
    key: 'movies',
    label: 'Movies',
    noun: 'movie',
    plural: 'movies',
    paths: { home: '/', picks: '/picks', start: '/start' },
    genres: GENRES,
    picksTitle: 'Picked for you',
    start: 'Pick a few movies you love, and your home page fills with picks made for you.',
    unlocks: 'your home page fills with picks made for you',
  },
  tv: {
    key: 'tv',
    label: 'TV',
    noun: 'show',
    plural: 'shows',
    paths: { home: '/tv', picks: '/tv/picks', start: '/tv/start' },
    genres: TV_GENRES,
    picksTitle: 'Shows picked for you',
    start: 'The picks below come from the movies you like. Pick a few shows you love to make them yours.',
    unlocks: 'your TV page follows your taste in shows',
    page: {
      title: 'TV shows',
      forUsers: 'Shows picked from the movies and shows you like.',
      forVisitors: 'Shows linked by people who loved both, and by what they are about.',
      matureNote: 'Hide 18+ is on, so shows rated TV-MA, like Breaking Bad, are hidden here.',
      showcase: [
        { genre: null, title: 'Popular shows' },
        { genre: 'Crime', title: 'Crime' },
        { genre: 'Comedy', title: 'Comedy' },
        { genre: 'Sci-Fi', title: 'Sci-fi' },
        { genre: 'Mystery', title: 'Mystery' },
        { genre: 'Fantasy', title: 'Fantasy' },
      ],
    },
  },
  anime: {
    key: 'anime',
    label: 'Anime',
    noun: 'anime',
    plural: 'anime',
    paths: { home: '/anime', picks: '/anime/picks', start: '/anime/start' },
    genres: ANIME_GENRES,
    picksTitle: 'Anime picked for you',
    start: 'Pick a few anime you love, series or films, and this page fills with picks made for you.',
    unlocks: 'your anime page fills with picks made for you',
    page: {
      title: 'Anime',
      forUsers: 'Series and films picked from the anime you like. Your movie picks stay separate.',
      forVisitors: 'Series and films, picked for you by a model trained on ratings from anime fans.',
      matureNote: 'Hide 18+ is on, so anime rated TV-MA, like Attack on Titan, are hidden here.',
      showcase: [
        { genre: null, title: 'Popular anime' },
        { genre: 'Action', title: 'Action' },
        { genre: 'Suspense', title: 'Dark and tense' },
        { genre: 'Sports', title: 'Sports' },
        { genre: 'Comedy', title: 'Comedy' },
        { genre: 'Romance', title: 'Romance' },
      ],
    },
  },
});

/** "a movie", "a show", "an anime" */
export function oneOf(section) {
  return `${/^[aeiou]/.test(section.noun) ? 'an' : 'a'} ${section.noun}`;
}

/** How many of the user's likes count in this section. Liking an anime series says nothing about movies. */
export function likesIn(section, profile) {
  return profile?.sectionLikes?.[section.key] ?? 0;
}
