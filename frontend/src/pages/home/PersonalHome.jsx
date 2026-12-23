import { Link } from 'react-router';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { displayNameOf, firstName, greeting, todayLabel } from '../../domain/format.js';
import { SECTIONS } from '../../domain/sections.js';
import styles from './Home.module.css';
import { RecommendationFeed } from './RecommendationFeed.jsx';

/** The signed-in home page: greeting, the user's numbers and the movie recommendations. */
export function PersonalHome({ user }) {
  const { profile } = useProfile();
  const name = firstName(displayNameOf(profile, user));

  return (
    <>
      <header className={`container ${styles.greeting}`}>
        <div>
          <p className={styles.date}>{todayLabel()}</p>
          <h1 className={styles.greetingTitle}>
            {greeting()}, {name}
          </h1>
        </div>
        <Stats profile={profile} />
        <div className={styles.shortcuts}>
          <Button variant="accent" icon="sparkles" to="/tonight">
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

function Stats({ profile }) {
  const stats = [
    { icon: 'thumbUp', tone: styles.like, value: profile?.likes, label: 'liked', to: '/ratings' },
    { icon: 'bookmark', tone: styles.saved, value: profile?.watchlist, label: 'to watch', to: '/watchlist' },
    { icon: 'thumbDown', tone: styles.dislike, value: profile?.dislikes, label: 'not for me', to: '/ratings?tab=dislikes' },
    { icon: 'eyeOff', tone: styles.mature, value: profile && (profile.hideMature ? 'On' : 'Off'), label: 'Hide 18+', to: '/profile' },
  ];
  return (
    <nav className={styles.stats} aria-label="Your stats">
      {stats.map((stat) => (
        <Link key={stat.label} to={stat.to} className={styles.stat}>
          <Icon name={stat.icon} size={16} strokeWidth={2.4} className={stat.tone} />
          <strong>{stat.value ?? '–'}</strong> {stat.label}
        </Link>
      ))}
    </nav>
  );
}
