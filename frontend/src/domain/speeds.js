/** How fast a theme's animations can be. The slider on the Profile page goes through them in this order. */
export const SPEEDS = Object.freeze([
  { id: 'fast', name: 'Fast' },
  { id: 'normal', name: 'Normal' },
  { id: 'slow', name: 'Slow' },
]);

const USUAL = 'normal';

/** A speed's id. The usual one when nothing was chosen, or something that doesn't exist. */
export const knownSpeed = (id) => (SPEEDS.some((speed) => speed.id === id) ? id : USUAL);
