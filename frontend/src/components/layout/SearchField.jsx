import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { MAX_QUERY_LENGTH, MIN_QUERY_LENGTH, searchPath } from '../../domain/search.js';
import { Icon } from '../ui/Icon.jsx';
import styles from './SearchField.module.css';

/**
 * A search box that opens the search page. variant: "nav" (compact) or "large".
 * initialQuery: what the page shows now. onClear: when its × was tapped; the box keeps the focus, for the next search.
 */
export function SearchField({ initialQuery = '', variant = 'nav', autoFocus = false, onClear }) {
  const [query, setQuery] = useState(initialQuery);
  const [searched, setSearched] = useState(initialQuery);
  if (searched !== initialQuery) {
    setSearched(initialQuery); // another search was opened, for example by going back
    setQuery(initialQuery);
  }
  const input = useRef(null);
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) return;
    input.current.blur(); // closes a phone's keyboard, which covers the results
    navigate(searchPath(trimmed), { replace: trimmed === searched });
  };

  const clear = () => {
    setQuery('');
    input.current.focus();
    onClear?.();
  };

  return (
    <form role="search" className={`${styles.form} ${styles[variant]}`} onSubmit={submit}>
      <Icon name="search" size={variant === 'large' ? 22 : 16} className={styles.icon} />
      <input
        ref={input}
        type="search"
        className={styles.input}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Movies, shows, anime"
        aria-label="Search movies, shows and anime"
        maxLength={MAX_QUERY_LENGTH}
        enterKeyHint="search"
        autoFocus={autoFocus}
      />
      {query && (
        <button type="button" className={styles.clear} aria-label="Clear search" onClick={clear}>
          <Icon name="close" size={variant === 'large' ? 14 : 11} strokeWidth={3} />
        </button>
      )}
    </form>
  );
}
