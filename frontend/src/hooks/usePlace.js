import { useLocation } from 'react-router';

/** The current step in the browser's history, as PageMemory calls it. Going back gives the same place again. */
export function usePlace() {
  return useLocation().key;
}
