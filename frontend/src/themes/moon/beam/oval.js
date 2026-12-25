import { hasDot } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { EDGE } from '../colors.js';

const SOFT = 5; // pixels at its edge in which the stone comes back, dot by dot

/**
 * The shape of the light, for this size of it.
 * @returns {{mask: HTMLCanvasElement, edge: HTMLCanvasElement}}  mask: where the wall is like glass. edge: the red shine around it
 */
export function shapeOf({ across, up }) {
  const [width, height] = [across * 2 + 1, up * 2 + 1];
  const [mask, edge] = [new PixelSheet(width, height), new PixelSheet(width, height)];
  const [halfWide, halfHigh] = [across + 0.5, up + 0.5]; // without the half, its ends would be single dots
  const [solid, bright, deep] = ['#000000', ...EDGE].map(inkOf);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const inside = fromEdge((x - across) / halfWide, (y - up) / halfHigh, halfWide, halfHigh);
      if (inside < 0) continue;
      if (inside >= SOFT || hasDot(x, y, inside / SOFT)) mask.put(x, y, solid);
      if (inside < 1.2 && hasDot(x, y, 0.72)) edge.put(x, y, y < up ? bright : deep);
      else if (inside < 3 && hasDot(x, y, 0.3)) edge.put(x, y, deep);
    }
  }
  return { mask: canvasOf(mask), edge: canvasOf(edge) };
}

/** About how many pixels a point is inside the oval. */
function fromEdge(x, y, across, up) {
  const far = Math.hypot(x, y);
  if (far < 0.4) return up;
  return ((1 - far) / Math.hypot(x / across, y / up)) * far;
}

const canvasOf = (sheet) => sheet.showOn(document.createElement('canvas'));
