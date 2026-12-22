import { Link } from 'react-router';
import { GenreRow } from '../components/movie/GenreRow.jsx';
import { PageSpinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/auth/AuthContext.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { SECTIONS } from '../domain/sections.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { RecommendationFeed } from './home/RecommendationFeed.jsx';
import page from './Page.module.css';

const SHOWCASE = [
  { genre: null, title: 'Popular anime' },
  { genre: 'Action', title: 'Action' },
  { genre: 'Suspense', title: 'Dark and tense' },
  { genre: 'Sports', title: 'Sports' },
  { genre: 'Comedy', title: 'Comedy' },
  { genre: 'Romance', title: 'Romance' },
];

/** Anime series and films. Signed-in users get their own picks; visitors can look around. */
export function AnimePage() {
  const { user, ready } = useAuth();
  const { profile } = useProfile();
  useDocumentTitle('Anime');

  if (!ready) return <PageSpinner />;
  return (
    <>
      <header className="container">
        <div className={page.intro}>
          <h1 className={page.title}>Anime</h1>
          <p className={page.subtitle}>
            {user
              ? 'Series and films picked from the anime you like. Your movie picks stay separate.'
              : 'Series and films, picked for you by a model trained on ratings from anime fans.'}
          </p>
          {profile?.hideMature && (
            <p className={page.subtitle}>
              Hide 18+ is on, so anime rated TV-MA, like Attack on Titan, are hidden here.{' '}
              <Link to="/profile" className={page.link}>
                Change it
              </Link>
            </p>
          )}
        </div>
      </header>
      {user ? (
        <RecommendationFeed user={user} section={SECTIONS.anime} />
      ) : (
        SHOWCASE.map((row) => <GenreRow key={row.title} section={SECTIONS.anime} {...row} />)
      )}
    </>
  );
}
