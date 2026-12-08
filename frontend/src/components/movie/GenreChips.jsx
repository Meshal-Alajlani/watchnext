import { GENRES, genreLabel } from '../../domain/genres.js';
import { FilterChips } from '../ui/FilterChips.jsx';

const OPTIONS = [{ value: null, label: 'All' }, ...GENRES.map((genre) => ({ value: genre, label: genreLabel(genre) }))];

/** Genre filter chips. `value` is a genre name, or null for all. */
export function GenreChips({ value, onChange }) {
  return <FilterChips options={OPTIONS} value={value} onChange={onChange} label="Filter by genre" />;
}
