import { PagedGrid } from '../../components/movie/PagedGrid.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StateMessage } from '../../components/ui/StateMessage.jsx';
import { genreLabel } from '../../domain/genres.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import { queries } from '../../services/cache/queries.js';
import page from '../Page.module.css';
import styles from './Search.module.css';

const PAGE_SIZE = 40; // the API's maximum per request

/** All titles of one genre in a section, the best known ones first. */
export function GenreTitles({ section, genre }) {
  const title = `${genreLabel(genre)} ${section.plural}`;
  useDocumentTitle(title);

  return (
    <>
      <header className={page.header}>
        <Button variant="plain" size="sm" icon="chevronLeft" to={`/search?section=${section.key}`} className={styles.allGenres}>
          All genres
        </Button>
        <h1 className={page.title}>{title}</h1>
        <p className={page.subtitle}>Most popular first.</p>
      </header>
      <PagedGrid
        pageAt={(offset) => queries.genre({ section: section.key, genre, limit: PAGE_SIZE, offset })}
        empty={<StateMessage title={`No ${title} to show`} message="With Hide 18+ on, some genres can be empty." />}
      />
    </>
  );
}
