import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { useServices } from '../context/services/ServicesContext.js';
import { tabAt, tabPlace } from '../domain/tabs.js';
import { returnTo } from '../services/memory/returnTo.js';
import { usePlace } from './usePlace.js';

/**
 * New pages start at the top. Going back, and going to another tab, returns to where you were there. Used once, by the
 * frame around every page.
 */
export function usePageScroll() {
  const { memory } = useServices();
  const { pathname, search } = useLocation();
  const type = useNavigationType();
  const place = usePlace();
  const shown = useRef({ place: null, pathname: null, search: '' });

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = { place, pathname, search };
    const samePage = before.pathname === pathname;
    // Also when the tab's page wasn't opened from the tab bar, the tab goes on from here.
    if (!samePage && tabAt(before.pathname)) memory.copy(before.place, tabPlace(before));
    if (type === 'REPLACE' && samePage) memory.copy(before.place, place);

    const saved = memory.get(place, 'top');
    // A link inside the page, like "Skip to content", also counts as going back or forward, but leaves the address as it was.
    const inPage = type === 'POP' && saved === undefined && before.search === search;
    const stays = samePage && (type === 'REPLACE' || inPage);
    const returns = type === 'POP' || place === tabPlace({ pathname, search });
    const journey = stays ? null : returnTo(returns ? (saved ?? 0) : 0);

    // While the page is still too short to go back, where it is now says nothing about where the visitor was.
    const save = () => {
      if (!journey?.underway()) memory.set(place, 'top', Math.round(window.scrollY));
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      journey?.stop();
    };
  }, [memory, place, pathname, search, type]);
}
