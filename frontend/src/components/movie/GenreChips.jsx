import { genreLabel } from '../../domain/genres.js';
import { FilterChips } from '../ui/FilterChips.jsx';

/** Genre filter chips. `value` is a genre name, or null for all. */
export function GenreChips({ genres, value, onChange }) {
  const options = [{ value: null, label: 'All' }, ...genres.map((genre) => ({ value: genre, label: genreLabel(genre) }))];
  return <FilterChips options={options} value={value} onChange={onChange} label="Filter by genre" />;
}
