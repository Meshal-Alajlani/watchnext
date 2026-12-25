import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigationType } from 'react-router';
import { useServices } from '../context/services/ServicesContext.js';

const EMPTY = { data: undefined, error: null, old: false, lastVisit: false };

/**
 * Loads one of the `queries` and tracks loading and error state.
 *
 *   const movie = useApiQuery(queries.title(id));
 *
 * Going back shows the answer the page had, at once and complete, so the page is as long as it was. A new visit uses
 * a kept answer only while it's fresh. What is on screen stays until the question changes, so nothing moves by itself.
 * Only an answer from the last visit is replaced as soon as the new one is here.
 * enabled: false waits, for example until a search box has enough letters.
 * refreshOnReturn: after going back, quietly ask again if something changed. For lists the user adds to elsewhere.
 * The effects are layout effects, because the others wait until a poster has moved to its page (see OpeningPoster).
 */
export function useApiQuery({ key, ask }, { enabled = true, refreshOnReturn = false } = {}) {
  const { api, cache } = useServices();
  const returning = useNavigationType() === 'POP';
  const id = enabled ? JSON.stringify(key) : null;
  const [saved, setSaved] = useState({ id: null, ...EMPTY });

  let current = saved;
  if (saved.id !== id) {
    const kept = enabled ? cache.kept(key) : null;
    const usable = kept && (returning || !kept.old || kept.lastVisit);
    current = { id, ...EMPTY, ...(usable ? kept : null) };
    setSaved(current); // during this same render, so a kept answer is there in the first picture
  }

  const latest = useRef({ key, ask });
  useLayoutEffect(() => {
    latest.current = { key, ask };
  });

  const loading = enabled && current.data === undefined && !current.error;
  const refreshing = current.lastVisit || (refreshOnReturn && current.old);

  useLayoutEffect(() => {
    if (!loading && !refreshing) return undefined;
    let wanted = true;
    const { key: asked, ask: question } = latest.current;
    const answer = loading ? cache.need(asked, () => question(api)) : cache.load(asked, () => question(api));
    answer.then(
      (data) => wanted && setSaved({ id, ...EMPTY, data }),
      (error) => wanted && setSaved((before) => ({ ...EMPTY, id, data: before.data, error: before.data === undefined ? error : null })),
    );
    return () => {
      wanted = false;
    };
  }, [api, cache, id, loading, refreshing]);

  return {
    data: current.data,
    error: current.error,
    loading,
    reload: () => setSaved({ id, ...EMPTY }),
  };
}
