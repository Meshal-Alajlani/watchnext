import { useEffect, useLayoutEffect, useRef } from 'react';

const SETTLED = 400; // milliseconds: by then every card has slid into its place, see useSlideIntoPlace

/**
 * Keeps a row where the user left it when its cards change. A row snaps to its cards, and the browser scrolls along with
 * the one it had snapped to: a card that comes back before that one (Undo) would stay out of sight.
 * ref: the row. order: different whenever its cards changed.
 */
export function useStillRow(ref, order) {
  const left = useRef(0);

  useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return undefined;
    row.style.scrollSnapType = 'none';
    row.scrollLeft = left.current;
    const later = setTimeout(() => (row.style.scrollSnapType = ''), SETTLED);
    return () => clearTimeout(later);
  }, [ref, order]);

  useEffect(() => {
    const row = ref.current;
    const remember = () => (left.current = row.scrollLeft);
    row?.addEventListener('scroll', remember, { passive: true });
    return () => row?.removeEventListener('scroll', remember);
  }, [ref, order]);
}
