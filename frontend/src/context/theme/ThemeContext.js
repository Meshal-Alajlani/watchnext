import { createContext, useContext } from 'react';

export const ThemeContext = createContext({ id: 'original', icons: {}, logo: null });

/** The theme that is on, and what it draws itself: { id, icons, logo }. The original look draws nothing itself. */
export const useTheme = () => useContext(ThemeContext);
