import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

const GIVE_UP_AFTER = 5000; // milliseconds to wait for a page to be long enough again
const positions = new Map(); // history entry => how far down the page was

/** New pages start at the top. Going back returns to where you were, even when the page has to load again first. */
export function useScrollMemory() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const shownPath = useRef(null);

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useLayoutEffect(() => {
    let stopRestoring;
    if (shownPath.current !== pathname) {
      shownPath.current = pathname;
      const saved = type === 'POP' ? positions.get(key) : 0;
      stopRestoring = scrollWhenPossible(saved ?? 0);
    }
    const save = () => positions.set(key, window.scrollY);
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      stopRestoring?.();
    };
  }, [key, pathname, type]);
}

// Scrolls now, and again each time the page grows, until it gets there or the visitor scrolls themselves.
function scrollWhenPossible(top) {
  window.scrollTo(0, top);
  if (window.scrollY >= top - 2) return undefined;
  const stop = () => {
    clearTimeout(timer);
    growth.disconnect();
    for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.removeEventListener(event, stop);
  };
  const growth = new ResizeObserver(() => {
    window.scrollTo(0, top);
    if (window.scrollY >= top - 2) stop();
  });
  const timer = setTimeout(stop, GIVE_UP_AFTER);
  growth.observe(document.body);
  for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(event, stop, { passive: true });
  return stop;
}
