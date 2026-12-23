import { Button } from './Button.jsx';
import { Icon } from './Icon.jsx';
import styles from './StateMessage.module.css';

/** A centered message for empty, missing or failed content, with an optional action. level: 1 when it's the whole page. */
export function StateMessage({ icon = 'film', title, message, action, tone = 'neutral', level = 2 }) {
  const Heading = `h${level}`;
  return (
    <div className={styles.state}>
      <span className={`${styles.icon} ${tone === 'error' ? styles.error : ''}`}>
        <Icon name={icon} size={28} />
      </span>
      <Heading className={styles.title}>{title}</Heading>
      {message && <p className={styles.message}>{message}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}

/** The standard "something failed" message with a retry button. */
export function ErrorMessage({ error, onRetry, level }) {
  return (
    <StateMessage
      icon="alert"
      tone="error"
      level={level}
      title="Something went wrong"
      message={error?.message}
      action={
        onRetry && (
          <Button icon="refresh" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}
