import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '../../components/ui/Button.jsx';
import { Icon } from '../../components/ui/Icon.jsx';
import { SegmentedControl } from '../../components/ui/SegmentedControl.jsx';
import { useServices } from '../../context/services/ServicesContext.js';
import { genreLabel, genrePath } from '../../domain/genres.js';
import { searchPath } from '../../domain/search.js';
import { SECTIONS } from '../../domain/sections.js';
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js';
import styles from './Search.module.css';

const SECTION_OPTIONS = Object.values(SECTIONS).map(({ key, label }) => ({ value: key, label }));

/** The search page before anything is typed: your last searches, and the genres of one section. */
export function SearchStart({ section }) {
  useDocumentTitle('Search');
  const [, setParams] = useSearchParams();

  return (
    <>
      <h1 className="sr-only">Search</h1>
      <Recent />
      <section aria-labelledby="genres">
        <div className={styles.heading}>
          <h2 id="genres" className={styles.title}>
            Browse by genre
          </h2>
          <SegmentedControl
            label="Genres of"
            options={SECTION_OPTIONS}
            value={section.key}
            onChange={(key) => setParams({ section: key }, { replace: true })}
          />
        </div>
        <ul className={styles.genres}>
          {section.genres.map((genre, i) => (
            <li key={genre}>
              <Link to={genrePath(section, genre)} className={styles.genre} style={{ '--turn': i / section.genres.length }}>
                {genreLabel(genre)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Recent() {
  const { searches } = useServices();
  const [recent, setRecent] = useState(() => searches.all);
  if (recent.length === 0) return null;

  const clear = () => {
    searches.clear();
    setRecent([]);
  };

  return (
    <section aria-labelledby="recent" className={styles.recent}>
      <div className={styles.heading}>
        <h2 id="recent" className={styles.title}>
          Recent
        </h2>
        <Button variant="plain" size="sm" aria-label="Clear recent searches" onClick={clear}>
          Clear
        </Button>
      </div>
      <ul className={styles.queries}>
        {recent.map((query) => (
          <li key={query}>
            <Link to={searchPath(query)} className={styles.query}>
              <Icon name="search" size={15} />
              <span>{query}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
