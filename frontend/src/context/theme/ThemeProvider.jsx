import { useSyncExternalStore } from 'react';
import { useServices } from '../services/ServicesContext.js';
import { ThemeContext } from './ThemeContext.js';

export function ThemeProvider({ children }) {
  const { themes } = useServices();
  return <ThemeContext value={useSyncExternalStore(themes.subscribe, themes.worn)}>{children}</ThemeContext>;
}
