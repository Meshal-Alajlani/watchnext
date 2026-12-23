// The genres the API accepts (MovieLens names for movies). Keep in sync with Sections on the server.
export const GENRES = [
  'Action', 'Adventure', 'Animation', 'Children', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy',
  'Film-Noir', 'Horror', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western',
];

export const TV_GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy', 'History', 'Horror',
  'Medical', 'Mystery', 'Reality', 'Romance', 'Sci-Fi', 'Supernatural', 'Thriller', 'War',
];

export const ANIME_GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi',
  'Slice of Life', 'Sports', 'Supernatural', 'Suspense',
];

// Friendlier names for a few MovieLens genres.
const LABELS = { Children: 'Family', 'Film-Noir': 'Film noir' };

/** The page with all titles of a genre. */
export function genrePath(section, genre) {
  return `/search?section=${section.key}&genre=${encodeURIComponent(genre)}`;
}

export function genreLabel(genre) {
  return LABELS[genre] ?? genre;
}
