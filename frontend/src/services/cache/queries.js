/**
 * Everything the pages ask the API for. `key` is the name the answer is kept under in the QueryCache, `ask` gets it
 * from the MovieApi. Pages that ask for the same thing share its answer, like the top card and the title's own page.
 * @typedef {{key: Array, ask: (api: import('../api/MovieApi.js').MovieApi) => Promise}} Query
 */
export const queries = {
  title: (id) => ({ key: ['title', id], ask: (api) => api.movie(id) }),
  search: (text) => ({ key: ['search', text], ask: (api) => api.search(text) }),
  popular: (filter) => ({
    key: ['popular', filter.section, filter.genre, filter.limit, filter.offset],
    ask: (api) => api.popular(filter),
  }),
  genre: ({ section, genre, limit, offset }) => ({
    key: ['genre', section, genre, limit, offset],
    ask: async (api) => {
      const { items } = await api.popular({ section, genre, limit, offset });
      return { items, nextOffset: items.length > 0 ? offset + limit : null };
    },
  }),
  feed: (section) => ({ key: ['feed', section], ask: (api) => api.homeFeed({ section }) }),
  picks: (page) => ({ key: ['picks', page.section, page.offset, page.limit], ask: (api) => api.picks(page) }),
  watching: () => ({ key: ['watching'], ask: (api) => api.watching() }),
  upcoming: () => ({ key: ['upcoming'], ask: (api) => api.upcoming() }),
  watchlist: () => ({ key: ['watchlist'], ask: (api) => api.watchlist() }),
  ratings: (liked) => ({ key: ['ratings', liked], ask: (api) => api.ratings({ liked }) }),
};

/** The kinds that change on the server when the user rates, saves or starts something. */
export const PERSONAL_KINDS = ['feed', 'picks', 'watching', 'upcoming', 'watchlist', 'ratings'];

/** The kinds that change when the user is an episode further in a show they had started. */
export const PROGRESS_KINDS = ['watching'];
