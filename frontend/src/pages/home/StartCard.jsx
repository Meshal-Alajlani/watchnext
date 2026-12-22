import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { pluralOf } from '../../domain/sections.js';
import styles from './Home.module.css';

/** Invites new users to rate titles of a section until "Picked for you" unlocks. */
export function StartCard({ section, likes, target }) {
  const first = likes === 0;
  const remaining = target - likes;

  return (
    <section className="container">
      <div className={styles.start}>
        <span className={styles.startIcon}>
          <Icon name="sparkles" size={22} />
        </span>
        <div className={styles.startText}>
          <h2 className={styles.startTitle}>
            {first ? "Let's learn your taste" : `Like ${remaining} more to unlock Picked for you`}
          </h2>
          <p className={styles.startBody}>
            {first
              ? section.start
              : `Your picks get better with every ${section.noun} you rate.`}
          </p>
        </div>
        <Button variant="primary" to={section.paths.start}>
          {first ? 'Start' : `Rate ${pluralOf(section)}`}
        </Button>
      </div>
    </section>
  );
}
