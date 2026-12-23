import { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon.jsx';
import styles from './Poster.module.css';

const shownBefore = new Set(); // addresses of images the browser already has

/**
 * A movie poster. Under it lies a designed title card: a gradient whose color comes from the title, so each
 * movie keeps the same color everywhere. The image fades in over it. So while an image is slow, when it fails
 * and when there is none, there is always something to see. An image that was shown before is there at once, so
 * going back to a page doesn't look like loading it again.
 * Built from spans so it can sit inside buttons and links.
 */
export function Poster({ src, title, alt = '', eager = false, className = '' }) {
  const [loadedSrc, setLoadedSrc] = useState(() => (shownBefore.has(src) ? src : null));
  const [failedSrc, setFailedSrc] = useState(null);
  const hasImage = Boolean(src) && failedSrc !== src;
  const loaded = hasImage && loadedSrc === src;
  const known = shownBefore.has(src);
  const image = useRef(null);
  const onLoad = () => {
    shownBefore.add(src);
    setLoadedSrc(src);
  };

  // Loaded ahead of time: it's there in the first picture and has nothing to fade in from.
  useLayoutEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) setLoadedSrc(src);
  }, [src]);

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
          ref={image}
          src={src}
          alt={alt}
          className={loaded ? styles.loaded : undefined}
          loading={eager || known ? 'eager' : 'lazy'}
          decoding={known ? 'sync' : 'async'}
          onLoad={onLoad}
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
