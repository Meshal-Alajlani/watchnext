import { useLayoutEffect, useRef } from 'react';

const DOUBLE_TAP = 400; // milliseconds

/**
 * For a page that is there right after a tap: the second tap of a double one would hit whatever lies there now, like a
 * Like button. Returns the onClickCapture for the page, which ignores taps in the first moment.
 */
export function useNoDoubleTap() {
  const openedAt = useRef(Infinity);
  useLayoutEffect(() => {
    openedAt.current = performance.now();
  }, []);

  return (event) => {
    if (performance.now() - openedAt.current > DOUBLE_TAP) return;
    event.preventDefault();
    event.stopPropagation();
  };
}
