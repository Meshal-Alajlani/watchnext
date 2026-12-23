import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import styles from './Home.module.css';

/** Invites new users to rate titles of a section until there are enough to know their taste. */
export function StartCard({ section, likes, target }) {
  const first = likes === 0;
  const remaining = target - likes;
  const missing = `${remaining} more ${remaining === 1 ? section.noun : section.plural}`;

  return (
    <section className="container">
      <div className={styles.start}>
        <span className={styles.startIcon}>
          <Icon name="sparkles" size={22} />
        </span>
        <div className={styles.startText}>
          <h2 className={styles.startTitle}>
            {first ? "Let's learn your taste" : `Like ${missing}`}
          </h2>
          <p className={styles.startBody}>
            {first
              ? section.start
              : `Your picks get better with every ${section.noun} you rate.`}
          </p>
        </div>
        <Button variant={first ? 'primary' : 'secondary'} to={section.paths.start}>
          {first ? 'Start' : `Rate ${section.plural}`}
        </Button>
      </div>
    </section>
  );
}
