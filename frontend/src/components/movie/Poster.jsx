import { useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import styles from './Poster.module.css';

/**
 * A movie poster. Without an image (no poster, a failed load, or the classroom version),
 * it shows a designed title card instead: a gradient whose color comes from the title,
 * so each movie keeps the same color everywhere. Built from spans so it can sit inside buttons and links.
 */
export function Poster({ src, title, alt = '', eager = false, className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span className={`${styles.poster} ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span className={styles.card} style={{ '--hue': hueOf(title) }} role={alt ? 'img' : undefined} aria-label={alt || undefined}>
          <Icon name="film" size={18} className={styles.cardIcon} />
          <span className={styles.cardTitle}>{title}</span>
        </span>
      )}
    </span>
  );
}

// A stable color (0–359) from the title text.
function hueOf(text = '') {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.codePointAt(0)) % 360;
  return hash;
}
