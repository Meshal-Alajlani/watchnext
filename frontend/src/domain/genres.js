// The genres the API accepts (MovieLens names for movies). Keep in sync with Sections on the server.
export const GENRES = [
  'Action', 'Adventure', 'Animation', 'Children', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy',
  'Film-Noir', 'Horror', 'Musical', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western',
];

export const ANIME_GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi',
  'Slice of Life', 'Sports', 'Supernatural', 'Suspense',
];

// Friendlier names for a few MovieLens genres.
const LABELS = { Children: 'Family', 'Film-Noir': 'Film noir' };

export function genreLabel(genre) {
  return LABELS[genre] ?? genre;
}
