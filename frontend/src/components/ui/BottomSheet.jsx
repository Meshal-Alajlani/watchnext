import { useLayoutEffect, useRef, useState } from 'react';
import { useSwipeDown } from '../../hooks/useSwipeDown.js';
import styles from './BottomSheet.module.css';
import { Button } from './Button.jsx';

/**
 * A panel that slides up from the bottom of the screen, for a few choices. Built on the browser's own <dialog>, which
 * handles the focus and lies above everything. It's open for as long as it's on the page. Cancel, Escape, a tap beside
 * it and a swipe down close it: it slides away first, and then calls onClose.
 * anchored: on a wide screen it's a small menu instead, beside the element whose CSS says `anchor-name: --sheet`.
 * children: a function that gets `leave`, to close the panel after a choice.
 */
export function BottomSheet({ label, anchored = false, onClose, children }) {
  const sheet = useRef(null);
  const [leaving, setLeaving] = useState(false);
  const leave = () => setLeaving(true);
  useSwipeDown(sheet, leave);

  // A layout effect, because its clean-up still finds the dialog on the page.
  useLayoutEffect(() => {
    const dialog = sheet.current;
    dialog.showModal();
    (dialog.querySelector('[aria-current="true"]') ?? dialog.querySelector('[aria-pressed="true"]'))?.focus(); // the choice made before
    return () => dialog.close(); // puts the focus back where it was
  }, []);

  const onCancel = (event) => {
    event.preventDefault(); // Escape key: let React state decide, so it stays in sync
    leave();
  };
  const onClick = (event) => {
    if (event.target === sheet.current) leave(); // outside the content, on the dark part
  };
  const onAnimationEnd = (event) => {
    if (leaving && event.target === sheet.current) onClose();
  };

  return (
    <dialog
      ref={sheet}
      className={`${styles.sheet} ${anchored ? styles.anchored : ''} ${leaving ? styles.leaving : ''}`}
      aria-label={label}
      onCancel={onCancel}
      onClick={onClick}
      onAnimationEnd={onAnimationEnd}
    >
      <div className={styles.content}>
        {children(leave)}
        <Button size="lg" className={styles.cancel} onClick={leave}>
          Cancel
        </Button>
      </div>
    </dialog>
  );
}
