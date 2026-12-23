import { isWatching, nextPlace, nextPlaceLabel } from '../../domain/progress.js';
import { Button } from '../ui/Button.jsx';

/** One tap after an episode moves the user to the next one. Nothing while there is no episode to go on from. */
export function NextEpisodeButton({ item, place, onChange, className }) {
  const { seasons } = item;
  if (place.myEpisode === null || !isWatching(seasons, place)) return null;

  const label = nextPlaceLabel(seasons, place);
  return (
    <Button
      size="sm"
      icon={label === 'Seen it' ? 'check' : 'skip'}
      className={className}
      aria-label={`${label}: ${item.title}`}
      onClick={() => onChange(nextPlace(seasons, place))}
    >
      {label}
    </Button>
  );
}
