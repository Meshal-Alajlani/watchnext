import { Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/auth/AuthContext.js';
import { usePageFocus } from '../../hooks/usePageFocus.js';
import { usePageScroll } from '../../hooks/usePageScroll.js';
import { ErrorBoundary } from '../ui/ErrorBoundary.jsx';
import { Footer } from './Footer.jsx';
import styles from './Layout.module.css';
import { NavBar } from './NavBar.jsx';
import { TabBar } from './TabBar.jsx';

/** The frame around every page: navigation bar, page content, footer and the phone tab bar. */
export function Layout() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const main = usePageFocus();
  usePageScroll();

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <NavBar />
      <main id="main" ref={main} tabIndex={-1} className={styles.main}>
        {/* A crash on one page shows a friendly message. Another page, or another user, starts fresh. */}
        <ErrorBoundary key={`${pathname} ${user?.id}`}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <TabBar key={user?.id} /> {/* the next user starts with fresh tabs */}
    </div>
  );
}
