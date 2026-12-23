import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { useServices } from '../context/services/ServicesContext.js';
import { returnTo } from '../services/memory/returnTo.js';
import { usePlace } from './usePlace.js';

/** New pages start at the top. Going back returns to where you were. Used once, by the frame around every page. */
export function usePageScroll() {
  const { memory } = useServices();
  const { pathname } = useLocation();
  const type = useNavigationType();
  const place = usePlace();
  const shown = useRef({ place: null, pathname: null });

  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = { place, pathname };
    const samePage = before.pathname === pathname;
    if (type === 'REPLACE' && samePage) memory.copy(before.place, place);

    const saved = memory.get(place, 'top');
    const stays = samePage && (type === 'REPLACE' || (type === 'POP' && saved === undefined));
    const journey = stays ? null : returnTo(type === 'POP' ? (saved ?? 0) : 0);

    // While the page is still too short to go back, where it is now says nothing about where the visitor was.
    const save = () => {
      if (!journey?.underway()) memory.set(place, 'top', Math.round(window.scrollY));
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      journey?.stop();
    };
  }, [memory, place, pathname, type]);
}
