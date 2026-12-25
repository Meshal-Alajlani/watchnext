import { wantsCalm } from '../../pixel/calm.js';
import { hasDot, wavesFrom } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { inSteps } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';

const STEPS = [1, 0.82, 0.6, 0.38, 0.18]; // how much mist is left
const PAUSE = 55; // milliseconds

/** The next pick comes out of the mist. Returns how to end it. */
export function comeOutOfMist(poster) {
  if (wantsCalm()) return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-mosaic';
  poster.append(canvas);
  const [width, height] = [Math.ceil(poster.clientWidth / 2), Math.ceil(poster.clientHeight / 2)];
  const steps = STEPS.map((left) => () => paintMist(width, height, left).showOn(canvas));
  inSteps([...steps, () => canvas.remove()], PAUSE);
  return () => canvas.remove();
}

function paintMist(width, height, left) {
  const sheet = new PixelSheet(width, height);
  const [thick, thin] = ['#1a1122', '#3a2a46'].map(inkOf);
  const waves = [wavesFrom(12), wavesFrom(13)];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cloud = (waves[0](x / 14 + left * 3) + waves[1](y / 9 + x / 30)) / 2;
      const amount = left * 1.7 + (cloud - 0.5) * 1.6 + (y / height - 0.5) * 0.5 - 0.35;
      if (hasDot(x, y, amount)) sheet.put(x, y, cloud > 0.56 ? thin : thick);
    }
  }
  return sheet;
}
