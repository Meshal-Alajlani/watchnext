import { wantsCalm } from '../../pixel/calm.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { smallPosterOf } from '../../pixel/smallPoster.js';
import { PLUM } from '../colors.js';

const FPS = 21;
const FALL = [[0.01, 2], [0.03, 5], [0.17, 9], [0.42, 12], [0.76, 14], [1, 14]]; // how much of it is gone, and how far it tips
const BANDS = 12; // it leans in this many steps
const HIDDEN_FOR = 640; // milliseconds; by then the card has left the page

/** Not for me: the case tips to the side and drops behind the shelf. */
export const dropBehindShelf = (picture) => playFall(picture, FALL, HIDDEN_FOR);

/** Undone: it comes up again. */
export const climbBack = (picture) => playFall(picture, [...FALL].reverse(), (FALL.length * 1000) / FPS);

function playFall(picture, places, hiddenFor) {
  const area = placeOf(picture.getBoundingClientRect());
  const poster = wantsCalm() ? null : smallPosterOf(picture, area);
  if (!poster) return;
  briefly(picture, 'pixel-gone', hiddenFor);
  const draw = (pen, frame) => {
    const [gone, tip] = places[Math.min(frame, places.length - 1)];
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, pen.canvas.width, area.y + area.height); // the board hides what is below
    pen.clip();
    drawLeaning(pen, poster, area, Math.round(area.height * gone), tip);
    pen.restore();
  };
  playEffect((places.length * 1000) / FPS, draw, { fps: FPS });
}

function drawLeaning(pen, poster, { x, y, width, height }, drop, tip) {
  for (let band = 0; band < BANDS; band++) {
    const from = Math.round((height * band) / BANDS);
    const high = Math.round((height * (band + 1)) / BANDS) - from;
    const left = x + Math.round(tip * (1 - band / BANDS));
    dab(pen, PLUM.light, left - 1, y + from + drop, 1, high);
    pen.drawImage(poster, 0, from, width, high, left, y + from + drop, width, high);
    dab(pen, PLUM.deep, left + width, y + from + drop, 2, high); // the spine of the case
  }
}
