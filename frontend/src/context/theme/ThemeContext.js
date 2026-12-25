import { createContext, useContext } from 'react';

export const ThemeContext = createContext({ id: 'original', icons: {}, logo: null, hasSpeed: false });

/**
 * The theme that is on, and what it draws itself: { id, icons, logo }. The original look draws nothing itself.
 * hasSpeed: the user can choose how fast its animations are.
 */
export const useTheme = () => useContext(ThemeContext);
