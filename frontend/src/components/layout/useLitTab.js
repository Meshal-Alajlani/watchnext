import { useEffect, useState } from 'react';
import { useServices } from '../../context/services/ServicesContext.js';
import { tabAt, TABS } from '../../domain/tabs.js';
import { usePlace } from '../../hooks/usePlace.js';

/**
 * The address of the tab to light up. On a page inside, like a title, it's the tab it was opened from, and every page
 * remembers its own, so going back lights the right one again.
 */
export function useLitTab(pathname) {
  const { memory } = useServices();
  const place = usePlace();
  const [last, setLast] = useState(null);
  const lit = tabAt(pathname)?.to ?? memory.get(place, 'tab') ?? last ?? sectionOf(pathname);
  if (lit !== last) setLast(lit);

  useEffect(() => {
    if (lit) memory.set(place, 'tab', lit);
  }, [memory, place, lit]);
  return lit;
}

/** /anime/picks, opened from outside the site, belongs to Anime. */
function sectionOf(pathname) {
  return TABS.find(({ to }) => pathname.startsWith(`${to}/`))?.to ?? null;
}
