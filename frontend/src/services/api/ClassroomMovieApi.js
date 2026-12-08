import { ApiError } from './HttpClient.js';

// Ratings allowed in the classroom version: general and family audiences only.
// An unknown or "Not Rated" movie is left out, since it could be anything.
const SAFE_RATINGS = new Set(['G', 'PG', 'PG-13', 'TV-Y', 'TV-Y7', 'TV-Y7-FV', 'TV-G', 'TV-PG', 'TV-14', 'APPROVED', 'PASSED']);

/**
 * True when a movie may appear in the classroom version: a family-friendly age rating, and a
 * pass from the server's classroom check (scripts/check_posters.sh: the poster image, no Romance
 * genre, no suggestive plot). A movie that was blocked or not checked yet stays hidden.
 */
export function isClassroomSafe(item) {
  return !item.mature && SAFE_RATINGS.has(String(item.ageRating ?? '').toUpperCase()) && item.classroomSafe === true;
}

const clean = (items) => items.filter(isClassroomSafe);

/**
 * Classroom version of the movie API (Decorator pattern): it wraps any MovieApi and removes
 * 18+ and unrated movies, and movies that failed the classroom check, from every answer,
 * so nothing unsuitable can reach the screen during a presentation. The rest of the app doesn't
 * know it exists. Turned on with VITE_CLASSROOM=true (see .env.classroom and createServices.js).
 * @implements {import('./MovieApi.js').MovieApi}
 */
export class ClassroomMovieApi {
  #inner;

  /** @param {import('./MovieApi.js').MovieApi} inner */
  constructor(inner) {
    this.#inner = inner;
  }

  async search(query, options) {
    return clean(await this.#inner.search(query, options));
  }

  async popular(filter, options) {
    const result = await this.#inner.popular(filter, options);
    return { ...result, items: clean(result.items) };
  }

  async movie(id, options) {
    const page = await this.#inner.movie(id, options);
    if (!isClassroomSafe(page.item)) {
      throw new ApiError(404, "This movie isn't part of the classroom version.");
    }
    const related = Object.fromEntries(Object.entries(page.related).map(([name, items]) => [name, clean(items)]));
    return { item: page.item, related };
  }

  // Hide 18+ always shows as on, because it is.
  async profile(options) {
    return { ...(await this.#inner.profile(options)), hideMature: true };
  }

  async updateProfile(changes) {
    return { ...(await this.#inner.updateProfile(changes)), hideMature: true };
  }

  deleteProfile() {
    return this.#inner.deleteProfile();
  }

  async homeFeed(options) {
    const feed = await this.#inner.homeFeed(options);
    return { ...feed, rows: feed.rows.map((row) => ({ ...row, items: clean(row.items) })) };
  }

  async picks(page, options) {
    const result = await this.#inner.picks(page, options);
    return { ...result, items: clean(result.items) };
  }

  async ratings(filter, options) {
    return clean(await this.#inner.ratings(filter, options));
  }

  rate(id, liked) {
    return this.#inner.rate(id, liked);
  }

  clearRating(id) {
    return this.#inner.clearRating(id);
  }

  async watchlist(options) {
    return clean(await this.#inner.watchlist(options));
  }

  addToWatchlist(id) {
    return this.#inner.addToWatchlist(id);
  }

  removeFromWatchlist(id) {
    return this.#inner.removeFromWatchlist(id);
  }
}
