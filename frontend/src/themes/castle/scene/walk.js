import { wantsCalm } from '../../pixel/calm.js';

const WAY = 32; // pixels of the screen
const LASTS = 200; // milliseconds

/** The ground comes in from the side the visitor walks to. steps: how many places farther, and to the left below 0 */
export function walkInto(canvases, steps) {
  if (wantsCalm() || steps === 0) return;
  const from = { translate: `${Math.sign(steps) * WAY}px 0`, opacity: 0 };
  canvases.forEach((canvas) => canvas.animate([from, { translate: '0 0', opacity: 1 }], { duration: LASTS, easing: 'steps(5)' }));
}
