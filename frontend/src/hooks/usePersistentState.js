import { useEffect, useState } from 'react';

/**
 * useState that is also kept in localStorage, so the choice survives a page refresh.
 * Only for non-sensitive values such as filters and preferences, never passwords or tokens.
 * If storage is blocked (private browsing), it quietly works like plain useState.
 */
export function usePersistentState(key, initialValue) {
  const storageKey = `watchnext:${key}`;
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved === null ? initialValue : JSON.parse(saved);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage is full or blocked: the value still works for this visit.
    }
  }, [storageKey, value]);

  return [value, setValue];
}
