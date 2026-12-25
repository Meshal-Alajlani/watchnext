import { Button } from '../../components/ui/Button.jsx';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { displayNameOf, firstName, greeting } from '../../domain/format.js';
import { SECTIONS } from '../../domain/sections.js';
import styles from './Home.module.css';
import { RecommendationFeed } from './RecommendationFeed.jsx';

/** The signed-in home page: greeting, two shortcuts and the movie recommendations. */
export function PersonalHome({ user }) {
  const { profile } = useProfile();
  const name = firstName(displayNameOf(profile, user));

  return (
    <>
      <header className={`container ${styles.greeting}`}>
        <h1 className={styles.greetingTitle}>
          {greeting()}, {name}
        </h1>
        <div className={styles.shortcuts}>
          <Button variant="primary" icon="sparkles" to="/tonight">
            Pick for tonight
          </Button>
          <Button icon="calendar" to="/upcoming">
            Coming up
          </Button>
        </div>
      </header>

      <RecommendationFeed section={SECTIONS.movies} />
    </>
  );
}
