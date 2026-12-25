import { inkOf } from '../../pixel/colors.js';

const FACE = '#e2b77a';
const EDGE = '#8a5a3a';
const HAND = '#2a0f1c';
const HOUR = 60 * 60 * 1000;

/** The face of the tower clock, lit from inside. It shows the real time, as well as so few pixels can. */
export function paintClock(sheet, middleX, middleY, radius, now = new Date()) {
  const [face, edge, hand] = [FACE, EDGE, HAND].map(inkOf);
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const distance = Math.hypot(x, y);
      if (distance < radius + 0.4) sheet.put(middleX + x, middleY + y, distance > radius - 0.7 ? edge : face);
    }
  }
  const hours = ((now.getTime() - now.getTimezoneOffset() * 60 * 1000) / HOUR) % 12;
  paintHand(sheet, middleX, middleY, hours / 12, radius - 2, hand);
  paintHand(sheet, middleX, middleY, hours % 1, radius - 1, hand);
}

/** turn: 0 points up, 0.25 to the right */
function paintHand(sheet, x, y, turn, length, ink) {
  for (let i = 0; i <= length + 0.01; i += 0.5) {
    sheet.put(Math.round(x + Math.sin(turn * 2 * Math.PI) * i), Math.round(y - Math.cos(turn * 2 * Math.PI) * i), ink);
  }
}
