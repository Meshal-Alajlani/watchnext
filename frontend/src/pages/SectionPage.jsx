import { Link } from 'react-router';
import { GenreRow } from '../components/movie/GenreRow.jsx';
import { PageSpinner } from '../components/ui/Spinner.jsx';
import { useAuth } from '../context/auth/AuthContext.js';
import { useProfile } from '../context/profile/ProfileContext.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { RecommendationFeed } from './home/RecommendationFeed.jsx';
import page from './Page.module.css';

/** The page of a section: TV shows or anime. Signed-in users get their own picks; visitors can look around. */
export function SectionPage({ section }) {
  const { user, ready } = useAuth();
  const { profile } = useProfile();
  const { title, forUsers, forVisitors, matureNote, showcase } = section.page;
  useDocumentTitle(title);

  if (!ready) return <PageSpinner />;
  return (
    <>
      <header className="container">
        <div className={page.intro}>
          <h1 className={page.title}>{title}</h1>
          <p className={page.subtitle}>{user ? forUsers : forVisitors}</p>
          {profile?.hideMature && (
            <p className={page.subtitle}>
              {matureNote}{' '}
              <Link to="/profile" className={page.link}>
                Change it
              </Link>
            </p>
          )}
        </div>
      </header>
      {user ? (
        <RecommendationFeed section={section} />
      ) : (
        showcase.map((row) => <GenreRow key={row.title} section={section} {...row} />)
      )}
    </>
  );
}
