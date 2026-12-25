import { FAR_COUNT, farCloakIn } from './count.js';
import { dab } from '../../pixel/effect.js';

// Whoever lives in the mirror leaves his cloak in another room every day. It's the Count's own, turned inside out: red
// outside, black inside.

/** The rooms he goes through, one a day. */
const ROOMS = ['clocks', 'treasury', 'stair', 'portraits', 'theatre', 'bells'];
const DAY = 24 * 60 * 60 * 1000;

export function hangsToday(room, now = new Date()) {
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60 * 1000) / DAY);
  return ROOMS[day % ROOMS.length] === room;
}

const [GOLD, GOLD_SHADE] = ['#d8a656', '#86602f'];
const INSIDE_OUT = { c: '#8c1c29', o: '#c8434c', r: '#150c10', R: '#0b0609', w: GOLD_SHADE, f: '#0b0609', s: '#0b0609' };
const STAND = 9; // how much higher it is
export const CLOAK_SIZE = { width: FAR_COUNT.width, height: FAR_COUNT.height + STAND };

/** Returns how to draw it on its stand. y: the floor. */
export function cloakStand() {
  const cloak = farCloakIn(INSIDE_OUT);
  return (pen, { x, y }, isWorn) => {
    drawStand(pen, x, y);
    if (isWorn) return;
    pen.drawImage(cloak, x - (cloak.width >> 1), y - cloak.height - 5);
    for (const side of [-1, 0, 1]) for (let row = 0; row < 14; row++) dab(pen, '#5f1420', x + side * 6 + (row >> 3) * side, y - 23 + row);
  };
}

/** A pole with a knob, two hooks, and three feet. */
function drawStand(pen, x, y) {
  const top = y - CLOAK_SIZE.height;
  dab(pen, GOLD_SHADE, x, top + 2, 1, CLOAK_SIZE.height - 4);
  dab(pen, GOLD, x - 1, top, 3, 3);
  for (const side of [-1, 1]) {
    dab(pen, GOLD_SHADE, side < 0 ? x - 6 : x + 1, top + 7, 6);
    dab(pen, GOLD, x + side * 7, top + 4, 1, 3);
    dab(pen, GOLD, side < 0 ? x - 7 : x + 1, y - 2, 7, 1);
    dab(pen, GOLD, x + side * 8, y - 1, 1, 1);
  }
}
