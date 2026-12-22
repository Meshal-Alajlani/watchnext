import { useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import styles from './Poster.module.css';

/**
 * A movie poster. Under it lies a designed title card: a gradient whose color comes from the title, so each
 * movie keeps the same color everywhere. The image fades in over it. So while an image is slow, when it fails
 * and when there is none, there is always something to see.
 * Built from spans so it can sit inside buttons and links.
 */
export function Poster({ src, title, alt = '', eager = false, className = '' }) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const hasImage = Boolean(src) && failedSrc !== src;
  const loaded = hasImage && loadedSrc === src;

  return (
    <span className={`${styles.poster} ${className}`}>
      <span
        className={styles.card}
        style={{ '--hue': hueOf(title) }}
        role={alt && !hasImage ? 'img' : undefined}
        aria-label={hasImage ? undefined : alt || undefined}
        aria-hidden={hasImage || undefined}
      >
        <Icon name="film" size={18} className={styles.cardIcon} />
        <span className={styles.cardTitle}>{title}</span>
      </span>
      {hasImage && (
        <img
          src={src}
          alt={alt}
          className={loaded ? styles.loaded : undefined}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
        />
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
