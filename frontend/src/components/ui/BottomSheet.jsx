import { useLayoutEffect, useRef } from 'react';
import styles from './BottomSheet.module.css';
import { Button } from './Button.jsx';

/**
 * A panel that slides up from the bottom of the screen, for a few choices. Built on the browser's own <dialog>, which
 * handles the focus and lies above everything. It's open for as long as it's on the page.
 */
export function BottomSheet({ label, onClose, children }) {
  const sheet = useRef(null);

  // A layout effect, because its clean-up still finds the dialog on the page.
  useLayoutEffect(() => {
    const dialog = sheet.current;
    dialog.showModal();
    return () => dialog.close(); // puts the focus back where it was
  }, []);

  const onCancel = (event) => {
    event.preventDefault(); // Escape key: let React state decide, so it stays in sync
    onClose();
  };
  const onClick = (event) => {
    if (event.target === sheet.current) onClose(); // outside the content, on the dark part
  };

  return (
    <dialog ref={sheet} className={styles.sheet} aria-label={label} onCancel={onCancel} onClick={onClick}>
      <div className={styles.content}>
        {children}
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </dialog>
  );
}
