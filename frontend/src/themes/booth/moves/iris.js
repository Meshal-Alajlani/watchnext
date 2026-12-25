import { wantsCalm } from '../../pixel/calm.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { BEAM, DARK } from '../colors.js';

// The way old silent films ended: a round opening closes over the picture, until everything is dark.

const FPS = 26;
/** How far it is open, frame by frame. It waits a moment before the end, and all of it is over before the card leaves the page. */
const CLOSES = [0.84, 0.64, 0.46, 0.3, 0.2, 0.2, 0];
const BLINKS = [0.8, 0.55, 0.4, 0.4, 0.6, 0.85];
const HIDDEN_FOR = 640; // milliseconds
const MIDDLE = 0.42; // of the poster's height: where the faces are

/** Not for me. */
export function closeIris(picture) {
  if (wantsCalm()) return;
  playIris(picture, CLOSES);
  setTimeout(() => briefly(picture, 'pixel-gone', HIDDEN_FOR), lengthOf(CLOSES) - 20);
}

/** Undone. */
export const openIris = (picture) => playIris(picture, [...CLOSES].reverse());

/** Not for me, on the title's own page: the poster stays there. */
export const blinkIris = (picture) => playIris(picture, BLINKS);

const lengthOf = (steps) => (steps.length * 1000) / FPS;

function playIris(picture, steps) {
  const area = placeOf(picture.getBoundingClientRect());
  playEffect(lengthOf(steps), (pen, frame) => drawIris(pen, area, steps[Math.min(frame, steps.length - 1)]), { fps: FPS });
}

/** Row by row: what is left and right of the opening is dark, and a thin ring of light is at its edge. */
function drawIris(pen, { x, y, width, height }, open) {
  const middle = { x: width / 2, y: height * MIDDLE };
  const radius = Math.hypot(middle.x, height - middle.y) * open;
  for (let j = 0; j < height; j++) {
    const half = Math.round(Math.sqrt(Math.max(0, radius ** 2 - (j + 0.5 - middle.y) ** 2)));
    const left = Math.max(0, Math.min(width, Math.round(middle.x) - half));
    const right = Math.min(width, Math.max(left, Math.round(middle.x) + half));
    dab(pen, DARK, x, y + j, left);
    dab(pen, DARK, x + right, y + j, width - right);
    if (!half) continue;
    if (left > 0) dab(pen, BEAM.shade, x + left - 1, y + j);
    if (right < width) dab(pen, BEAM.shade, x + right, y + j);
  }
}
