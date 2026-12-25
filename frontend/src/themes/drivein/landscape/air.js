import { dab } from '../../pixel/effect.js';
import { isInside } from '../../pixel/page.js';
import { paintSmallCloud } from './sky.js';

// The one thing in the scene that moves by itself. Each of these gives a function that draws a moment of it.

/** Snow at night, fireflies at sunset, and by day a small cloud. */
export function airOf(palette) {
  if (palette.phase === 'night') return snow(palette);
  return palette.phase === 'sunset' ? fireflies : cloud(palette);
}

const isFree = ({ words, screen }, x, y) => {
  const isOnScreen = screen && isInside([{ x: screen.x, y: screen.y, right: screen.x + screen.width, bottom: screen.y + screen.height }], x, y, 2);
  return !isInside(words, x, y, 3) && !isOnScreen;
};

function snow(palette) {
  return (pen, plan, frame) => {
    for (let i = 0; i < plan.width / 9; i++) {
      const passed = frame * (1 + (i % 3) * 0.5);
      const x = Math.floor((i * 53.3 + passed * 1.3 + Math.sin(frame / 9 + i) * 3) % plan.width);
      const y = Math.floor((i * 37.7 + passed * 0.8) % (plan.horizon + 6));
      const size = i % 7 ? 1 : 2;
      if (y > 26 && isFree(plan, x, y)) dab(pen, palette.snow[i % 3 ? 1 : 0], x, y, size, size);
    }
  };
}

function fireflies(pen, plan, frame) {
  for (let i = 0; i < 9; i++) {
    if ((frame + i * 5) % 14 >= 8) continue; // dark for a moment
    const x = Math.floor((i * 71.3 + Math.sin(frame / 11 + i * 2) * 5 + 9) % plan.width);
    const y = plan.foot - 8 - Math.floor(((i * 13.7) % 26) + Math.sin(frame / 7 + i) * 2);
    if (isFree(plan, x, y)) dab(pen, '#ffe49c', x, y, 2, 2);
  }
}

function cloud(palette) {
  const sprite = paintSmallCloud(palette).showOn(document.createElement('canvas'));
  return (pen, plan, frame) => {
    const x = (Math.floor(frame / 5 + plan.width * 0.62) % (plan.width + 60)) - 30;
    const y = Math.round(plan.horizon * 0.34);
    if (isFree(plan, x, y) && isFree(plan, x + 40, y)) pen.drawImage(sprite, x, y);
  };
}
