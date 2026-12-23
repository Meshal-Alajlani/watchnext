import { useState } from 'react';
import { summaryLine } from '../../domain/format.js';
import { useTouchScreen } from '../../hooks/useTouchScreen.js';
import { BottomSheet } from '../ui/BottomSheet.jsx';
import { Icon } from '../ui/Icon.jsx';
import styles from './CardActions.module.css';
import { Poster } from './Poster.jsx';
import { RateButtons } from './RateButtons.jsx';

/**
 * Rating and saving a title from its card. With a mouse there are three small buttons. A finger needs more room, so a
 * touch screen gets one bigger button that opens the same three with their names.
 * actions: from useItemActions. variant: "overlay" on a poster, "compact" beside a text.
 */
export function CardActions({ item, actions, variant }) {
  const touch = useTouchScreen();
  if (!touch) return <RateButtons {...actions} title={item.title} variant={variant} />;
  return <ActionsButton item={item} actions={actions} variant={variant} />;
}

function ActionsButton({ item, actions, variant }) {
  const [open, setOpen] = useState(false);
  const label = `Rate or save ${item.title}`;

  return (
    <>
      <button
        type="button"
        className={`${styles.button} ${styles[variant]}`}
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="more" size={24} strokeWidth={3.2} />
      </button>
      {open && (
        <BottomSheet label={label} onClose={() => setOpen(false)}>
          <Choices item={item} actions={actions} onChosen={() => setOpen(false)} />
        </BottomSheet>
      )}
    </>
  );
}

function Choices({ item, actions, onChosen }) {
  const choose = (action) => () => {
    onChosen();
    action();
  };

  return (
    <>
      <div className={styles.about}>
        <Poster src={item.poster} title={item.title} eager className={styles.poster} />
        <div className={styles.text}>
          <p className={styles.title}>{item.title}</p>
          <p className={styles.meta}>{summaryLine(item)}</p>
        </div>
      </div>
      <RateButtons
        {...actions}
        onLike={choose(actions.onLike)}
        onDislike={choose(actions.onDislike)}
        onToggleWatchlist={choose(actions.onToggleWatchlist)}
        title={item.title}
        variant="list"
      />
    </>
  );
}
