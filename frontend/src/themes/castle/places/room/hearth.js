import { inkOf } from '../../../pixel/colors.js';
import { dab } from '../../../pixel/effect.js';
import { hasDot } from '../../../pixel/chance.js';
import { STONE } from '../../colors.js';

const SIZE = { half: 21, height: 36 };
const OPENING = { half: 13, height: 21 };
const FLAMES = [[-8, 4], [-5, 7], [-2, 5], [1, 8], [4, 5], [7, 6]]; // from the middle, and how high
const FLICKER = [0, 1, 0, -1, 1, 0, 2, -1];

/** A low fire in a big fireplace. x: its middle, y: the floor */
export function paintHearth(sheet, { x, y }) {
  const [stone, joint, light, rim, dark, glow] = [STONE.wall, STONE.joint, STONE.brick, '#7a4a3a', '#060308', '#1d0a0c'].map(inkOf);
  const top = y - SIZE.height;
  sheet.box(x - SIZE.half, top, SIZE.half * 2 + 1, SIZE.height, stone);
  for (let row = 1; row * 5 < SIZE.height; row++) {
    sheet.box(x - SIZE.half, top + row * 5, SIZE.half * 2 + 1, 1, joint);
    for (let at = (row & 1) * 5; at < SIZE.half * 2; at += 10) sheet.box(x - SIZE.half + at, top + row * 5 - 4, 1, 4, joint);
  }
  for (const side of [-1, 1]) sheet.box(x + side * SIZE.half - (side > 0 ? 1 : 0), top, 2, SIZE.height, light);
  for (let j = 0; j < OPENING.height; j++) {
    const half = Math.round(OPENING.half * Math.min(1, Math.sqrt((j + 1) / 7)));
    for (let i = -half; i <= half; i++) {
      const isGlow = hasDot(x + i, y - j, 1.1 - (OPENING.height - j) / 12);
      sheet.put(x + i, y - OPENING.height + j, isGlow ? glow : dark);
    }
    sheet.put(x - half - 1, y - OPENING.height + j, rim);
    sheet.put(x + half + 1, y - OPENING.height + j, rim);
  }
  sheet.box(x - SIZE.half - 4, top - 3, SIZE.half * 2 + 9, 3, light);
  sheet.box(x - SIZE.half - 4, top - 3, SIZE.half * 2 + 9, 1, rim);
  sheet.box(x - SIZE.half - 2, top, SIZE.half * 2 + 5, 1, joint);
  sheet.box(x - 9, y - 2, 19, 2, inkOf('#3a1a14')); // the logs
}

export function drawFire(pen, { x, y }, frame) {
  FLAMES.forEach(([at, high], i) => {
    const now = Math.max(2, high + FLICKER[(frame + i * 3) % FLICKER.length]);
    dab(pen, '#7a2a1a', x + at - 1, y - 1 - now, 3, now);
    dab(pen, '#b85a26', x + at, y - 1 - now + 2, 2, Math.max(1, now - 2));
    if (now > 5) dab(pen, '#f0a94e', x + at, y - 4, 1, 2);
  });
}
