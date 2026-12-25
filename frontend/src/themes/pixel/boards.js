import { pictureUrl } from './letters.js';

/**
 * A board with stepped corners, as a picture for border-image. It is small, and the browser stretches its middle.
 * @param {object} colors  { fill, top, side, bottom, line }: the edges, and maybe a thin line inside
 * @param {number} cut     how many pixels the corners are cut
 */
export function boardUrl({ fill, top, side, bottom, line = null }, cut = 2) {
  const size = 2 * (cut + 3) + 1;
  const toEdge = (value) => Math.min(value, size - 1 - value);
  // Is this pixel part of the board, or of the smaller one that lies `inset` pixels inside of it?
  const isOn = (x, y, inset = 0) =>
    toEdge(x) >= inset && toEdge(y) >= inset && toEdge(x) + toEdge(y) >= cut + inset * 2 - (inset ? 1 : 0);
  const isRim = (x, y, inset) =>
    !isOn(x - 1, y, inset) || !isOn(x + 1, y, inset) || !isOn(x, y - 1, inset) || !isOn(x, y + 1, inset);

  const letterAt = (x, y) => {
    if (!isOn(x, y)) return '.';
    if (!isOn(x, y - 1)) return 't';
    if (!isOn(x, y + 1)) return 'b';
    if (isRim(x, y, 0)) return 's';
    return line && isOn(x, y, 2) && isRim(x, y, 2) ? 'l' : 'f';
  };
  const rows = Array.from({ length: size }, (_, y) => Array.from({ length: size }, (_, x) => letterAt(x, y)).join(''));
  return pictureUrl(rows, { f: fill, t: top, s: side, b: bottom, l: line });
}
