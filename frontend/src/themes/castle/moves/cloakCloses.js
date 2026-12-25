import { dab, placeOf, playEffect } from '../../pixel/effect.js';
import { BLOOD } from '../colors.js';

const FPS = 20;
const CLOSED = [0.45, 0.85, 1, 1, 0.92, 0.7, 0.42, 0.16]; // how far, frame by frame
const FOLD = 13;

/** "Another one": the Count closes his cloak over the card, and when it opens there is another title. */
export function closeCloakOnClick() {
  const onClick = (event) => {
    const card = event.target.closest('.Tonight__choose button:not(:disabled)')?.closest('.Tonight__card');
    if (card) closeCloak(placeOf(card.getBoundingClientRect()));
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

function closeCloak({ x, y, width, height }) {
  const half = width / 2;
  const draw = (pen, frame) => {
    const closed = CLOSED[Math.min(frame, CLOSED.length - 1)];
    for (let row = 0; row < height; row += 2) {
      const swing = Math.sin((row / height) * Math.PI) * 10 * (1 - closed);
      const reach = Math.max(0, Math.round(half * closed - swing));
      drawSide(pen, x, y + row, reach, 1);
      drawSide(pen, x + width, y + row, reach, -1);
    }
  };
  playEffect((CLOSED.length * 1000) / FPS, draw, { fps: FPS });
}

/** Two rows of one half: dark cloth with folds, and the red lining at its edge. */
function drawSide(pen, from, y, reach, way) {
  const at = (start, wide) => (way > 0 ? from + start : from - start - wide);
  if (!reach) return;
  dab(pen, '#0a070e', at(0, reach), y, reach, 2);
  for (let fold = FOLD; fold < reach - 5; fold += FOLD) dab(pen, '#1a1123', at(fold, 1), y, 1, 2);
  dab(pen, BLOOD.deep, at(reach - Math.min(reach, 5), Math.min(reach, 5)), y, Math.min(reach, 5), 2);
  dab(pen, BLOOD.body, at(reach - Math.min(reach, 2), Math.min(reach, 2)), y, Math.min(reach, 2), 2);
}
