import { useEffect, useRef } from 'react';
import { Button } from '../../components/ui/Button.jsx';
import { useUndoKey } from '../../hooks/useUndoKey.js';
import styles from './Toast.module.css';

const VISIBLE_MS = [3200, 6000, 10000, 10000]; // with no button, one, two or three: time to read it, decide and reach them

/** One message. It leaves by itself, but never while the pointer or the keyboard is on its buttons. */
export function ToastMessage({ message, tone, actions, onLeave }) {
  const timer = useRef(null);
  const act = (action) => () => {
    onLeave();
    action.onClick();
  };
  const undo = actions.find((action) => action.isUndo);
  useUndoKey(undo ? act(undo) : null);

  const wait = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(onLeave, VISIBLE_MS[actions.length]);
  };
  const stay = () => clearTimeout(timer.current);
  useEffect(() => {
    timer.current = setTimeout(onLeave, VISIBLE_MS[actions.length]);
    return () => clearTimeout(timer.current);
  }, [onLeave, actions.length]);

  return (
    <div className={`${styles.toast} ${tone === 'error' ? styles.error : ''} ${actions.length > 1 ? styles.question : ''}`}>
      <span className={styles.message}>{message}</span>
      {actions.length > 0 && (
        <span className={styles.actions} onPointerEnter={stay} onPointerLeave={wait} onFocus={stay} onBlur={wait}>
          {actions.map((action) => (
            <Button
              key={action.label}
              variant={action.icon ? 'secondary' : 'plain'}
              size="sm"
              icon={action.icon}
              aria-keyshortcuts={action.isUndo ? 'Control+Z Meta+Z' : undefined}
              onClick={act(action)}
            >
              {action.label}
            </Button>
          ))}
        </span>
      )}
    </div>
  );
}
