// The five tabs at the bottom of a phone, and how each one keeps its place.

export const TABS = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/tv', label: 'TV', icon: 'tv' },
  { to: '/anime', label: 'Anime', icon: 'anime' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/watchlist', label: 'Watchlist', icon: 'bookmark' },
];

/** Goes with a link of the tab bar: such a visit goes on where the tab was left. */
export const TAB_VISIT = { tab: true };

/** The tab whose own page this is, or undefined for the pages inside. */
export function tabAt(pathname) {
  return TABS.find(({ to }) => to === pathname);
}

/** The name PageMemory knows a tab's page by. Each address has its own, because a search and the search's start are two pages. */
export function tabPlace({ pathname, search }) {
  return `tab:${pathname}${search}`;
}
