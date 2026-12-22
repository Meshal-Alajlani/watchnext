import { useSyncExternalStore } from 'react';

/** How many posters fit next to each other right now. The number itself is decided in tokens.css (--columns). */
export function useColumns() {
  return useSyncExternalStore(subscribe, readColumns);
}

function subscribe(onChange) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

function readColumns() {
  return Number(getComputedStyle(document.documentElement).getPropertyValue('--columns')) || 2;
}
