import { useState } from 'react';
import { useServices } from '../context/services/ServicesContext.js';
import { usePlace } from './usePlace.js';

/** useState that comes back as it was when the visitor goes back to this page. `name` must be unique on the page. */
export function usePlaceState(name, initialValue) {
  const { memory } = useServices();
  const place = usePlace();
  const [value, setValue] = useState(() => memory.get(place, name) ?? initialValue);

  const change = (next) => {
    memory.set(place, name, next);
    setValue(next);
  };
  return [value, change];
}
