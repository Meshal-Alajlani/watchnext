import { hasDot } from '../../pixel/chance.js';
import { dab } from '../../pixel/effect.js';
import { FLAME } from '../colors.js';

const SHAPES = [0, 1, 0, 2, 0, 0, 1, 2]; // how it flickers, frame by frame

/** A small flame. x and y: the wick below it */
export function drawFlame(pen, x, y, frame) {
  const shape = SHAPES[frame % SHAPES.length];
  if (shape < 2) dab(pen, FLAME.edge, x + shape, y - 5);
  dab(pen, FLAME.body, x, y - 4);
  dab(pen, FLAME.body, x - 1, y - 3, 3, 2);
  dab(pen, FLAME.core, x, y - 3, 1, 2);
  dab(pen, FLAME.edge, x, y - 1);
}

/** The light in the air around a flame, in dots. */
export function drawHalo(pen, x, y, reach, colors = ['#4a2018', '#2f1519']) {
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const part = Math.hypot(i, j) / reach;
      if (part < 0.5 && hasDot(x + i, y + j, 0.95 - part)) dab(pen, colors[0], x + i, y + j);
      else if (part < 1 && hasDot(x + i, y + j, 0.62 - part * 0.55)) dab(pen, colors[1], x + i, y + j);
    }
  }
}
