import { drawFlame, drawHalo } from '../../castle/drawing/flame.js';

const GLOW = ['#6b3f22', '#452a18'];

/** What burns on the wall. Every flame has its own time. @param {{x: number, y: number}[]} candles */
export function drawFlames(pen, candles, frame, reach = 7) {
  candles.forEach(({ x, y }, i) => {
    drawHalo(pen, x, y - 3, reach, GLOW);
    drawFlame(pen, x, y, frame + i * 3);
  });
}
