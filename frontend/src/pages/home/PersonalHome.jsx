import { Widget } from '../../components/ui/Widget.jsx';
import { useProfile } from '../../context/profile/ProfileContext.js';
import { displayNameOf, firstName, greeting, todayLabel } from '../../domain/format.js';
import { SECTIONS } from '../../domain/sections.js';
import styles from './Home.module.css';
import { RecommendationFeed } from './RecommendationFeed.jsx';

/** The signed-in home page: greeting, widgets and the movie recommendations. */
export function PersonalHome({ user }) {
  const { profile } = useProfile();
  const name = firstName(displayNameOf(profile, user));

  return (
    <>
      <header className={`container ${styles.greeting}`}>
        <p className={styles.date}>{todayLabel()}</p>
        <h1 className={styles.greetingTitle}>
          {greeting()}, {name}
        </h1>
      </header>

      <HomeWidgets profile={profile} />

      <RecommendationFeed user={user} section={SECTIONS.movies} />
    </>
  );
}

function HomeWidgets({ profile }) {
  const show = (value) => (profile ? value : '–');
  return (
    <section className={`container ${styles.widgets}`} aria-label="Your stats">
      <Widget icon="thumbUp" tone="like" label="Liked" value={show(profile?.likes)} caption="titles you love" to="/ratings" />
      <Widget
        icon="bookmark"
        tone="accent"
        label="Watchlist"
        value={show(profile?.watchlist)}
        caption="saved for later"
        to="/watchlist"
      />
      <Widget
        icon="thumbDown"
        tone="dislike"
        label="Not for me"
        value={show(profile?.dislikes)}
        caption="won't be suggested"
        to="/ratings?tab=dislikes"
      />
      <Widget
        icon="eyeOff"
        tone="mature"
        label="Hide 18+"
        value={show(profile?.hideMature ? 'On' : 'Off')}
        caption="family mode"
        to="/profile"
      />
    </section>
  );
}
