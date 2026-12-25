import { dab } from '../../../pixel/effect.js';

const PUFFS = 5;
const EVERY = 9; // frames from one puff to the next
const LASTS = PUFFS * EVERY;
const COLORS = ['#38283f', '#2c1e33', '#231629']; // it gets lost in the night

/** Thin smoke that the wind takes to the left. x, y: the top of the chimney */
export function drawSmoke(pen, { x, y }, frame) {
  for (let i = 0; i < PUFFS; i++) {
    const age = (frame + i * EVERY) % LASTS;
    const part = age / LASTS;
    const size = 1 + Math.round(part * 3);
    const [left, top] = [Math.round(x - part * part * 20 - Math.sin(age / 4 + i)), Math.round(y - 2 - part * 21)];
    const color = COLORS[Math.floor(part * COLORS.length)];
    dab(pen, color, left, top, size + 1, size);
    if (size > 2) dab(pen, color, left - 1, top + 1, size + 3, size - 2); // round
  }
}
