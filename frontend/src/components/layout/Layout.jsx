import { Outlet, useLocation } from 'react-router';
import { useAuth } from '../../context/auth/AuthContext.js';
import { usePageFocus } from '../../hooks/usePageFocus.js';
import { usePageScroll } from '../../hooks/usePageScroll.js';
import { ErrorBoundary } from '../ui/ErrorBoundary.jsx';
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
      <footer className={styles.footer}>
        <div className={`container ${styles.footerInner}`}>
          <p>WatchNext, a CPIT-405 student project</p>
          <p>
            Movie details from <a href="https://www.omdbapi.com/">OMDb</a>. Recommendations learned from{' '}
            <a href="https://grouplens.org/datasets/movielens/">MovieLens</a> ratings. Series and directors from{' '}
            <a href="https://www.wikidata.org/">Wikidata</a>. Anime picks learned from the{' '}
            <a href="https://www.kaggle.com/datasets/ramazanturann/user-animelist-dataset">User Animelist Dataset</a> by
            Ramazan Turan, matched to IMDb with <a href="https://github.com/Fribb/anime-lists">anime-lists</a>. TV picks learned from{' '}
            <a href="https://amazon-reviews-2023.github.io/">Amazon Reviews 2023</a> and Wikipedia. Shows and seasons from{' '}
            <a href="https://www.tvmaze.com/">TVmaze</a>. Ratings: information courtesy of{' '}
            <a href="https://www.imdb.com">IMDb</a>, used with permission. Some posters from{' '}
            <a href="https://en.wikipedia.org/">Wikipedia</a>.
          </p>
        </div>
      </footer>
      <TabBar key={user?.id} /> {/* the next user starts with fresh tabs */}
    </div>
  );
}
