import { useLocation } from 'react-router';
import { tabPlace } from '../domain/tabs.js';

/**
 * Where the visitor is, as PageMemory calls it: the current step in the browser's history, so going back gives the same
 * place again. A visit through the tab bar is always the same place too, so a tab is there as it was left.
 */
export function usePlace() {
  const location = useLocation();
  return location.state?.tab ? tabPlace(location) : location.key;
}
