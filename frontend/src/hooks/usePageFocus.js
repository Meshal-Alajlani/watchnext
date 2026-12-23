import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/**
 * Puts the keyboard and the screen reader at the start of a new page, where they would otherwise stay on a link that is
 * gone. Not when the page has already chosen something itself, like the search box. Returns the ref for <main>.
 */
export function usePageFocus() {
  const main = useRef(null);
  const { key } = useLocation(); // a new one for every page that is opened
  const type = useNavigationType();
  const shown = useRef(key);

  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    if (type === 'PUSH' && !main.current.contains(document.activeElement)) main.current.focus({ preventScroll: true });
  }, [key, type]);

  return main;
}
