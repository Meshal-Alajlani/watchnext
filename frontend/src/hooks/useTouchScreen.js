import { useSyncExternalStore } from 'react';

const noHover = window.matchMedia('(hover: none)');

/** Whether the site is used with a finger, which can't hover over things. The same question as @media (hover: none) in CSS. */
export function useTouchScreen() {
  return useSyncExternalStore(subscribe, () => noHover.matches);
}

function subscribe(onChange) {
  noHover.addEventListener('change', onChange);
  return () => noHover.removeEventListener('change', onChange);
}
