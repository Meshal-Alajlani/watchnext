import { Link } from 'react-router';
import { useOpenTitle } from '../../hooks/useOpenTitle.js';
import { OpeningPoster } from './OpeningPoster.jsx';
import styles from './WideCardFrame.module.css';

/**
 * What every wide card has: the poster in its own glow, and the title, whose link covers the whole card.
 * children: what comes under the title. Buttons need `position: relative` to lie above that link.
 */
export function WideCardFrame({ item, children }) {
  const { opening, link } = useOpenTitle(item);

  return (
    <article className={styles.card}>
      {item.poster && <div className={styles.glow} style={{ backgroundImage: `url("${item.poster}")` }} aria-hidden="true" />}
      <OpeningPoster item={item} opening={opening} className={styles.poster} />
      <div className={styles.body}>
        <h3 className={styles.title}>
          <Link {...link} className={styles.link}>
            {item.title}
          </Link>
        </h3>
        {children}
      </div>
    </article>
  );
}
