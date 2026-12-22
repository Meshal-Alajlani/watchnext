import { useEffect, useRef, useState } from 'react';
import { useServices } from '../context/services/ServicesContext.js';

/**
 * Loads a long list page by page and keeps it as one list.
 * loadPage(api, offset, signal) answers { items, nextOffset }, with nextOffset null on the last page.
 * initialPages: how many to load at once, to bring a list back the way it was.
 */
export function usePagedQuery(loadPage, { initialPages = 1 } = {}) {
  const { api } = useServices();
  const loadRef = useRef(loadPage);
  const [wanted, setWanted] = useState(initialPages);
  const [pages, setPages] = useState([]);
  const [error, setError] = useState(null);
  const offset = pages.length > 0 ? pages.at(-1).nextOffset : 0;
  const ended = offset === null;
  const loading = !ended && !error && pages.length < wanted;

  useEffect(() => {
    loadRef.current = loadPage;
  });

  useEffect(() => {
    if (!loading) return undefined;
    const controller = new AbortController();
    loadRef.current(api, offset, controller.signal).then(
      (page) => setPages((old) => [...old, page]),
      (reason) => {
        if (reason?.name !== 'AbortError') setError(reason);
      },
    );
    return () => controller.abort();
  }, [api, loading, offset]);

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

function uniqueById(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}
