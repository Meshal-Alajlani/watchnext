import { useLayoutEffect } from 'react';
import { useServices } from '../context/services/ServicesContext.js';
import { usePlace } from './usePlace.js';

/** Remembers how far a row was moved sideways. filled: its cards are there, so it can be moved back. */
export function useRowScroll(ref, name, filled) {
  const { memory } = useServices();
  const place = usePlace();

  useLayoutEffect(() => {
    const row = ref.current;
    if (!row || !filled) return undefined;
    const saved = memory.get(place, `row:${name}`);
    if (saved) row.scrollLeft = saved;
    const save = () => memory.set(place, `row:${name}`, Math.round(row.scrollLeft));
    row.addEventListener('scroll', save, { passive: true });
    return () => row.removeEventListener('scroll', save);
  }, [ref, memory, place, name, filled]);
}
