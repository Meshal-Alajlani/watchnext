import { useNavigate, useSearchParams } from 'react-router';
import { SearchField } from '../../components/layout/SearchField.jsx';
import { MIN_QUERY_LENGTH } from '../../domain/search.js';
import { SECTIONS } from '../../domain/sections.js';
import { useTouchScreen } from '../../hooks/useTouchScreen.js';
import page from '../Page.module.css';
import { GenreTitles } from './GenreTitles.jsx';
import { SearchResults } from './SearchResults.jsx';
import { SearchStart } from './SearchStart.jsx';

/** Everything on this page is in its address: ?q=batman, ?section=tv&genre=Crime, or nothing for the start. */
export function SearchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const touch = useTouchScreen();
  const query = (params.get('q') ?? '').trim();
  const searching = query.length >= MIN_QUERY_LENGTH;
  const section = Object.hasOwn(SECTIONS, params.get('section')) ? SECTIONS[params.get('section')] : SECTIONS.movies;
  const genre = section.genres.includes(params.get('genre')) ? params.get('genre') : null;

  return (
    <div className={`container ${page.page}`}>
      <div className={page.header}>
        <SearchField
          initialQuery={query}
          variant="large"
          autoFocus={!searching && !genre && !touch} // on a phone the keyboard would cover the page
          onClear={query ? () => navigate('/search') : undefined}
        />
      </div>
      {searching && <SearchResults query={query} />}
      {!searching && genre && <GenreTitles key={`${section.key} ${genre}`} section={section} genre={genre} />}
      {!searching && !genre && <SearchStart section={section} />}
    </div>
  );
}
