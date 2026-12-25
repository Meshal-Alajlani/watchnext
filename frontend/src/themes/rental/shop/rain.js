import { randomFrom } from '../../pixel/chance.js';
import { dab } from '../../pixel/effect.js';

const NEAR = { speed: 6, length: 4, color: '#a9bcd0' };
const FAR = { speed: 4, length: 2, color: '#5a6c98' };
const ROOM = 70; // pixels of glass for each drop

const random = randomFrom(77);
const DROPS = Array.from({ length: 60 }, () => ({ x: random(), y: random(), kind: random() < 0.4 ? NEAR : FAR }));

/** The rain outside, a little slanted. frame: the picture of the movement */
export function drawRain(pen, { x, y, width, height }, frame) {
  const count = Math.min(DROPS.length, Math.round((width * height) / ROOM));
  for (const { x: across, y: down, kind } of DROPS.slice(0, count)) {
    const atX = (((Math.floor(across * width) - frame) % width) + width) % width;
    const atY = (Math.floor(down * height) + frame * kind.speed) % height;
    dab(pen, kind.color, x + atX, y + atY, 1, Math.min(kind.length, height - atY));
  }
}
