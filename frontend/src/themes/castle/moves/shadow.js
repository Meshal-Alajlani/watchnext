import { wantsCalm } from '../../pixel/calm.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { BLOOD, EYES } from '../colors.js';

const FPS = 24;
const FLIGHT = 460; // milliseconds
const TAIL = 0.34; // how much of the way it covers
const HEAD = 7;

/** Watchlist: a shadow with eyes comes out of the poster and slips into the Watchlist tab, from where it looks back. */
export function sendShadow(from, tab) {
  const start = middleOf(placeOf(from));
  const end = middleOf(placeOf(tab.getBoundingClientRect()));
  const frames = (FLIGHT * FPS) / 1000;
  const count = Math.ceil((Math.hypot(end.x - start.x, end.y - start.y) * TAIL) / 3) + 6; // blots, so close that they are one body
  const placeAt = (part) => {
    const eased = part * part * (3 - 2 * part);
    const wave = Math.sin(part * Math.PI * 2.5) * 12 * (1 - part);
    return { x: start.x + (end.x - start.x) * eased + wave, y: start.y + (end.y - start.y) * eased };
  };
  const draw = (pen, frame) => {
    const part = Math.min(1, (frame + 1) / frames);
    const blots = Array.from({ length: count }, (_, i) => ({
      ...placeAt(Math.max(0, part - (i / count) * TAIL)),
      radius: Math.max(0.6, HEAD * (1 - part * 0.4) * (1 - i / count) ** 0.8),
    }));
    blots.forEach((blot) => drawBlot(pen, BLOOD.deep, blot, blot.radius + 1));
    blots.forEach((blot) => drawBlot(pen, '#070409', blot, blot.radius));
    const [head] = blots;
    for (const side of [-3, 2]) dab(pen, EYES, Math.round(head.x) + side, Math.round(head.y) - 1, 2, 1);
  };
  playEffect(FLIGHT, draw, { fps: FPS });
  setTimeout(() => briefly(tab, 'ct-watched', 900), wantsCalm() ? 0 : FLIGHT - 20);
}

const middleOf = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 });

function drawBlot(pen, color, { x, y }, radius) {
  for (let row = -Math.ceil(radius); row <= radius; row++) {
    const half = Math.round(Math.sqrt(Math.max(0, radius * radius - row * row)));
    if (half) dab(pen, color, Math.round(x) - half, Math.round(y) + row, half * 2);
  }
}
