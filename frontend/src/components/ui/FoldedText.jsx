import { useLayoutEffect, useRef, useState } from 'react';
import styles from './FoldedText.module.css';

/**
 * A text that shows its first three lines on a phone, and the rest after a tap on "more". Larger screens show all of it.
 * Whether it's open is up to the page, so the page can remember it.
 */
export function FoldedText({ text, open, onOpen, className = '' }) {
  const paragraph = useRef(null);
  const [cut, setCut] = useState(false);

  useLayoutEffect(() => {
    const element = paragraph.current;
    // It reports once right away and again whenever the text gets another width, like after turning the phone.
    const observer = new ResizeObserver(() => setCut(element.scrollHeight > element.clientHeight + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, open]);

  return (
    <div className={`${styles.box} ${className}`}>
      <p ref={paragraph} className={`${styles.text} ${open ? '' : styles.folded} ${cut ? styles.cut : ''}`}>
        {text}
      </p>
      {cut && (
        <button type="button" className={styles.more} onClick={onOpen}>
          more
        </button>
      )}
    </div>
  );
}
