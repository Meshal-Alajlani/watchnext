import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { TAB_VISIT, tabAt, TABS } from '../../domain/tabs.js';
import { Icon } from '../ui/Icon.jsx';
import styles from './TabBar.module.css';
import { useLitTab } from './useLitTab.js';

/**
 * The iOS-style tab bar at the bottom of the screen on phones. The account is at the top right, as on the PC.
 * As in an iPhone's apps, a tab is there as it was left, and tapping the one you're on goes to the top.
 */
export function TabBar() {
  const { pathname, search } = useLocation();
  const here = tabAt(pathname);
  const lit = useLitTab(pathname);
  const [searches, setSearches] = useState({}); // tab => the end of its last address, like ?q=batman
  if (here && searches[here.to] !== search) setSearches({ ...searches, [here.to]: search });

  const onClick = (event, tab) => {
    if (tab !== here || window.scrollY === 0) return;
    event.preventDefault();
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <nav className={styles.bar} aria-label="Tabs">
      {TABS.map((tab) => {
        const active = tab.to === lit;
        return (
          <Link
            key={tab.to}
            to={tab === here ? tab.to : tab.to + (searches[tab.to] ?? '')}
            state={TAB_VISIT}
            replace={tab === here}
            aria-current={tab === here ? 'page' : undefined}
            className={`${styles.tab} ${active ? styles.active : ''}`}
            onClick={(event) => onClick(event, tab)}
          >
            <Icon name={tab.icon} size={22} filled={active && tab.icon !== 'search'} strokeWidth={active ? 2.4 : 2} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
