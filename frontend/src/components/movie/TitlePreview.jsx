import { titleDetailsLine } from '../../domain/format.js';
import { useApiQuery } from '../../hooks/useApiQuery.js';
import { queries } from '../../services/cache/queries.js';
import { CardFacts } from './CardFacts.jsx';
import { Poster } from './Poster.jsx';
import styles from './TitlePreview.module.css';

/** What a title is about, without opening its page: poster, facts, length, genres and the story. */
export function TitlePreview({ item }) {
  const { data } = useApiQuery(queries.title(item.id));

  return (
    <div className={styles.preview}>
      <Poster src={item.poster} title={item.title} eager className={styles.poster} />
      <div className={styles.text}>
        <p className={styles.title}>{item.title}</p>
        <CardFacts item={item} />
        <p className={styles.details}>{data && titleDetailsLine(data.item)}</p>
      </div>
      <p className={styles.story}>{data?.item.plot}</p>
    </div>
  );
}
