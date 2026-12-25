import { BEAM, DARK, METAL } from '../colors.js';

const BIG = 8; // from this width on, a seat has round corners and a seam

/**
 * One row of seats from behind: dark shapes, with some of the screen's light on their upper edge.
 * @typedef {object} Row
 * @property {number} x
 * @property {number} right
 * @property {number} y
 * @property {number} width   of one seat
 * @property {number} height
 * @property {string} [color]
 * @property {{x: number, reach: number}|null} [light]  where the light is, and how far it comes. null: only shapes
 */

/** @param {Row} row */
export function paintSeats(brush, { x, right, y, width, height, color = METAL.shade, light = null }) {
  const count = Math.floor((right - x) / (width + 1));
  const first = x + ((right - x - count * (width + 1)) >> 1);
  for (let i = 0; i < count; i++) paintSeat(brush, { x: first + i * (width + 1), y, width, height }, color, light);
}

function paintSeat(brush, { x, y, width, height }, color, light) {
  const corner = width > BIG ? 2 : 1;
  for (let j = 0; j < height; j++) {
    const cut = Math.max(0, corner - j);
    brush(color, x + cut, y + j, width - 2 * cut);
  }
  if (light) {
    const edge = edgeColor(Math.abs(x + width / 2 - light.x), light.reach);
    brush(edge, x + corner, y, width - 2 * corner);
    if (width > BIG) {
      brush(edge, x + 1, y + 1);
      brush(METAL.body, x + width - 2, y + 1);
      brush(DARK, x + 3, y + 4, width - 6); // the seam
      brush(DARK, x + 3, y + 5, 1, height - 5);
      brush(DARK, x + width - 4, y + 5, 1, height - 5);
    }
  }
  if (height > 4) brush(color, x - 1, y + height - 3, width + 2, 3);
}

const edgeColor = (distance, reach) => (distance < reach * 0.45 ? BEAM.shade : distance < reach ? METAL.edge : METAL.body);
