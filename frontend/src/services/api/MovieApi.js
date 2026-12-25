/**
 * The movie data contract the app depends on. RestMovieApi implements it against the
 * WatchNext PHP API; a fake with the same methods can stand in for tests or offline work.
 * The same shapes are used for movies, TV shows and anime.
 *
 * @typedef {object} MovieSummary  The short form used by cards and rows.
 * @property {string} id             IMDb id, for example "tt0468569".
 * @property {'movie'|'tv'} kind
 * @property {string} title
 * @property {number|null} year
 * @property {string|null} poster    Image URL.
 * @property {string|null} ageRating For example "PG-13".
 * @property {boolean} mature        True for R, NC-17, X, TV-MA and 18+.
 * @property {number|null} imdbRating
 * @property {'like'|'dislike'|null} myRating
 * @property {boolean} inWatchlist
 * @property {number|null} mySeason  The season the user is on (see domain/progress.js). Null: not watching.
 * @property {number|null} myEpisode  The episode they are on. Null: they only said the season.
 * @property {Seasons|null} seasons  Only for series.
 * @property {{id: string, title: string}|null} [because]  The liked movie that led to this pick.
 *
 * @typedef {MovieSummary & {section: SectionKey}} ListedTitle  A title on the watchlist, or one the user rated.
 *
 * @typedef {{season: number, name: string|null, date: string|null}} Season  date is its first day, "2026-01-08".
 *
 * @typedef {object} Seasons
 * @property {number|null} count  Seasons that have started. Null for endless shows, like One Piece.
 * @property {number} episodes   Episodes aired so far.
 * @property {number|null} minutes  How long all of those take. Null when nobody knows.
 * @property {number[]|null} perSeason  How many of them are in season 1, 2 and so on. Null when count is.
 * @property {Season|null} latest
 * @property {(Season & {continues: boolean})|null} next  What's coming. No date: announced only. continues: the
 *   season already started, and date is its next episode.
 *
 * @typedef {MovieSummary & {coming: {what: 'season'|'episode'|'movie', date: string|null, season: number|null}}} UpcomingTitle
 *   What a title has next. No date: announced only. Movies have no season.
 *
 * @typedef {MovieSummary & {
 *   genres: string[], plot: string|null, runtime: string|null, released: string|null,
 *   directors: string[], writers: string[], actors: string[], language: string|null,
 *   country: string|null, awards: string|null, series: string[],
 *   imdbUrl: string|null, parentsGuideUrl: string|null,
 *   anime: {format: string, episodes: number|null, otherTitle: string|null}|null,
 *   episodeRatings: RatedSeason[], bestEpisodes: BestEpisode[]
 * }} MovieDetails  episodeRatings is empty for movies, and for series hardly anybody rated.
 *
 * @typedef {{season: number, episodes: {number: number, rating: number|null}[]}} RatedSeason  IMDb's ratings and season
 *   numbers. No rating: too few people voted for that episode.
 *
 * @typedef {{season: number, episode: number, rating: number}} BestEpisode  One of the few that stand out, with our
 *   season numbers. A show's list is in the order they are watched. Empty when IMDb cuts the show up in another way.
 *
 * @typedef {object} MoviePage
 * @property {MovieDetails} item
 * @property {{earlier: MovieSummary[], next: MovieSummary[], sameDirector: MovieSummary[], moreLikeThis: MovieSummary[],
 *   shows: MovieSummary[], sameStory: MovieSummary[], moreAnime: MovieSummary[],
 *   similarLikes: MovieSummary[]}} related  sameStory and moreAnime are filled for anime; shows are the TV shows related
 *   to a movie or a show; similarLikes are up to two titles the user liked that are among the closest to this one.
 *
 * @typedef {object} Profile
 * @property {string|null} displayName
 * @property {boolean} hideMature
 * @property {number} likes
 * @property {number} dislikes
 * @property {number} watchlist
 * @property {{movies: number, tv: number, anime: number}} sectionLikes  How many likes count in each section.
 *
 * @typedef {'movies'|'tv'|'anime'} SectionKey  Leave it out for movies.
 *
 * @typedef {object} FeedRow
 * @property {string} key
 * @property {string} title
 * @property {'model'|'new'|'season'|'weekend'|'filter'|'rule'|'popularity'} source
 * @property {MovieSummary[]} items
 *
 * @typedef {{signal?: AbortSignal}} RequestOptions
 *
 * @typedef {object} MovieApi
 * @property {(query: string, options?: RequestOptions) => Promise<MovieSummary[]>} search
 * @property {(filter?: {section?: SectionKey, genre?: string|null, limit?: number, offset?: number}, options?: RequestOptions) => Promise<{genres: string[], items: MovieSummary[]}>} popular
 * @property {(id: string, options?: RequestOptions) => Promise<MoviePage>} movie
 * @property {(options?: RequestOptions) => Promise<Profile>} profile
 * @property {(changes: {displayName?: string, hideMature?: boolean}) => Promise<Profile>} updateProfile
 * @property {() => Promise<void>} deleteProfile
 * @property {(page?: {section?: SectionKey}, options?: RequestOptions) => Promise<{likes: number, rows: FeedRow[]}>} homeFeed
 * @property {(page?: {section?: SectionKey, offset?: number, limit?: number}, options?: RequestOptions) => Promise<{items: MovieSummary[], nextOffset: number|null}>} picks
 *   All of the model's picks, best match first, one page at a time.
 * @property {(options?: RequestOptions) => Promise<UpcomingTitle[]>} upcoming  For liked and saved titles, soonest first.
 * @property {(filter?: {liked?: boolean}, options?: RequestOptions) => Promise<ListedTitle[]>} ratings
 * @property {(id: string, liked: boolean) => Promise<void>} rate
 * @property {(id: string) => Promise<void>} clearRating
 * @property {(options?: RequestOptions) => Promise<ListedTitle[]>} watchlist  Last added first.
 * @property {(id: string, place?: {addedAt?: string|null}) => Promise<void>} addToWatchlist  addedAt, from
 *   removeFromWatchlist, puts a title back in its old place.
 * @property {(id: string) => Promise<string|null>} removeFromWatchlist  Answers when it had been added.
 * @property {(options?: RequestOptions) => Promise<(MovieSummary & {section: SectionKey, bestEpisodes: BestEpisode[]})[]>} watching  Shows and
 *   anime the user started and hasn't finished, last changed first.
 * @property {(id: string, place: {season: number, episode: number|null}) => Promise<void>} setPlace  Where the user is.
 * @property {(id: string) => Promise<void>} clearPlace  They aren't watching it.
 */
export {};
