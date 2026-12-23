import { NavLink } from 'react-router';
import { Icon } from '../ui/Icon.jsx';
import styles from './TabBar.module.css';

const TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/tv', label: 'TV', icon: 'tv' },
  { to: '/anime', label: 'Anime', icon: 'star' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/watchlist', label: 'Watchlist', icon: 'bookmark' },
];

/** The iOS-style tab bar at the bottom of the screen on phones. The account is at the top right, as on the PC. */
export function TabBar() {
  return (
    <nav className={styles.bar} aria-label="Tabs">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => `${styles.tab} ${isActive ? styles.active : ''}`}
        >
          <Icon name={tab.icon} size={22} />
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
