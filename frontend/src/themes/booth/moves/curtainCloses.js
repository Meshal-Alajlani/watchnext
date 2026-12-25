import { wantsCalm } from '../../pixel/calm.js';
import { brushOn } from '../../pixel/brush.js';
import { placeOf, playEffect } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { paintCurtain } from '../hall/curtain.js';

const FPS = 21;
const CLOSED = [0.45, 0.85, 1, 1, 0.72, 0.4, 0.15]; // how far, frame by frame

/** "Another one": the curtain closes over the card, and when it opens there is another title. */
export function closeCurtainOnClick() {
  const onClick = (event) => {
    const card = event.target.closest('.Tonight__choose button:not(:disabled)')?.closest('.Tonight__card');
    if (card && !wantsCalm()) closeCurtain(placeOf(card.getBoundingClientRect()));
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}

function closeCurtain({ x, y, width, height }) {
  const half = Math.ceil(width / 2);
  const [left, right] = ['right', 'left'].map((lightFrom) => pictureOf(half, height, lightFrom));
  const draw = (pen, frame) => {
    const reach = Math.round(half * CLOSED[Math.min(frame, CLOSED.length - 1)]);
    pen.save();
    pen.beginPath();
    pen.rect(x, y, width, height);
    pen.clip();
    pen.drawImage(left, x + reach - half, y);
    pen.drawImage(right, x + width - reach, y);
    pen.restore();
  };
  playEffect((CLOSED.length * 1000) / FPS, draw, { fps: FPS });
}

function pictureOf(width, height, lightFrom) {
  const sheet = new PixelSheet(width, height);
  paintCurtain(brushOn(sheet), { x: 0, y: 0, width, height }, { seed: 21, fold: 10, lightFrom });
  return sheet.showOn(document.createElement('canvas'));
}
