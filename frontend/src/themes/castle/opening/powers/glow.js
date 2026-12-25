import { dotAt } from '../../../pixel/chance.js';

const CLEAR = 0;

/**
 * Fills the canvas pixel by pixel. No color is mixed: where one goes over into another, there are dots.
 * @param {CanvasRenderingContext2D} pen
 * @param {import('./places.js').Point} middle
 * @param {(aside: number, below: number, dot: number) => number} inkAt  a color of inkOf(), or 0 for none. The place is
 *   seen from the middle. dot: when the one at this pixel comes, 0 to 1
 */
export function paintAround(pen, middle, inkAt) {
  const { width, height } = pen.canvas;
  const picture = pen.createImageData(width, height);
  const inks = new Uint32Array(picture.data.buffer);
  for (let y = 0, i = 0; y < height; y++) {
    for (let x = 0; x < width; x++, i++) inks[i] = inkAt(x - middle.x, y - middle.y, dotAt(x, y));
  }
  pen.putImageData(picture, 0, 0);
}

/**
 * The light around a poster, round like a flame's. Gives a function like the inkAt above.
 * @param {DOMRect} poster
 * @param {number[]} colors  the outer one, the inner one
 * @param {number} far       as a part of the poster's half size
 */
export function glowAround(poster, [outer, inner], far) {
  const [wide, high] = [(poster.width / 4) * far, (poster.height / 4) * far];
  return (aside, below, dot) => {
    const glow = (1 - Math.sqrt((aside / wide) ** 2 + (below / high) ** 2)) * 2.4;
    if (glow - 0.5 > dot) return inner;
    return glow > dot ? outer : CLEAR;
  };
}
