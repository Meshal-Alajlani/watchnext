import { useEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router';
import { useServices } from '../context/services/ServicesContext.js';

/**
 * Loads a long list page by page and keeps it as one list.
 * pageAt(offset): the query of one page. It answers { items, nextOffset }, with nextOffset null on the last page.
 * initialPages: how many to show at first, to bring a list back the way it was.
 */
export function usePagedQuery(pageAt, { initialPages = 1 } = {}) {
  const { api, cache } = useServices();
  const returning = useNavigationType() === 'POP';
  const latest = useRef(pageAt);
  const [wanted, setWanted] = useState(initialPages);
  const [pages, setPages] = useState(() => keptPages(cache, pageAt, initialPages, returning));
  const [error, setError] = useState(null);
  const offset = nextOffset(pages);
  const ended = offset === null;
  const loading = !ended && !error && pages.length < wanted;

  useEffect(() => {
    latest.current = pageAt;
  });

  useEffect(() => {
    if (!loading) return undefined;
    let current = true;
    const { key, ask } = latest.current(offset);
    cache.load(key, () => ask(api)).then(
      (page) => current && setPages((old) => [...old, page]),
      (reason) => current && setError(reason),
    );
    return () => {
      current = false;
    };
  }, [api, cache, loading, offset]);

  return {
    items: uniqueById(pages.flatMap((page) => page.items)),
    pageCount: wanted,
    loading,
    ended,
    error,
    loadMore: () => setWanted((count) => count + 1),
    retry: () => setError(null),
  };
}

/** The first pages of the list, as far as they were kept. */
function keptPages(cache, pageAt, count, returning) {
  const pages = [];
  while (pages.length < count && nextOffset(pages) !== null) {
    const kept = cache.kept(pageAt(nextOffset(pages)).key);
    if (!kept || (kept.old && !returning)) break;
    pages.push(kept.data);
  }
  return pages;
}

function nextOffset(pages) {
  return pages.length > 0 ? pages.at(-1).nextOffset : 0;
}

function uniqueById(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}
