import { BEAM, DARK, METAL } from '../colors.js';

/**
 * Where a projector stands.
 * @typedef {{x: number, y: number, looksRight: boolean}} Projector
 */

export const PROJECTOR = { width: 62, height: 54 };
const LENS = { x: 1, y: 37 };
const REELS = [{ x: 18, y: 12, radius: 12 }, { x: 46, y: 10, radius: 10 }]; // their middles

/** Where the light comes out. */
export const lensOf = (projector) => pointIn(projector, LENS);

export const reelsOf = (projector) => REELS.map((reel) => ({ ...pointIn(projector, reel), radius: reel.radius }));

/** It is drawn looking to the left. */
const pointIn = ({ x, y, looksRight }, point) => ({ x: looksRight ? x + PROJECTOR.width - 1 - point.x : x + point.x, y: y + point.y });

/** The projector from the side, without its reels: those turn, see Hall.js. */
export function paintProjector(anyBrush, { x, y, looksRight }) {
  const brush = (color, atX, atY, wide = 1, high = 1) =>
    anyBrush(color, looksRight ? x + PROJECTOR.width - atX - wide : x + atX, y + atY, wide, high);
  paintArms(brush);
  paintLampHouse(brush);
  paintBody(brush);
  paintLens(brush);
  paintFeet(brush);
}

/** A block of metal: its upper and left edge catch the light. */
function paintPart(brush, x, y, width, height, [face, lit, shaded]) {
  brush(DARK, x - 1, y, width + 2, height);
  brush(DARK, x, y - 1, width, height + 2);
  brush(face, x, y, width, height);
  brush(lit, x, y, width);
  brush(lit, x, y + 1, 1, height - 1);
  brush(shaded, x + 1, y + height - 1, width - 1);
  brush(shaded, x + width - 1, y + 1, 1, height - 1);
}

/** What holds the two reels. */
function paintArms(brush) {
  for (let i = 0; i < 17; i++) {
    brush(DARK, 18 + Math.floor(i / 4), 11 + i, 4);
    brush(METAL.edge, 19 + Math.floor(i / 4), 11 + i, 2);
  }
  brush(DARK, 45, 10, 4, 14);
  brush(METAL.edge, 46, 10, 2, 14);
}

/** The lamp shines through its slots. */
function paintLampHouse(brush) {
  paintPart(brush, 43, 22, 14, 24, [METAL.body, METAL.edge, METAL.shade]);
  paintPart(brush, 42, 20, 16, 2, [METAL.edge, METAL.light, METAL.body]);
  for (let i = 0; i < 3; i++) {
    brush(BEAM.body, 47, 27 + i * 4, 8, 2);
    brush(BEAM.core, 48, 27 + i * 4, 4);
  }
}

function paintBody(brush) {
  paintPart(brush, 16, 27, 28, 21, [METAL.body, METAL.light, METAL.shade]);
  brush(METAL.edge, 17, 28, 26);
  brush(DARK, 22, 31, 16, 14); // the door, with its handle
  brush(METAL.edge, 23, 32, 14, 12);
  brush(METAL.light, 23, 32, 14);
  brush(METAL.body, 24, 42, 13, 2);
  brush(DARK, 34, 36, 2, 4);
  brush(BEAM.body, 34, 36, 1, 3);
  [6, 6, 4].forEach((width, i) => brush(METAL.body, 25, 35 + i * 2, width));
  brush(BEAM.shade, 40, 44, 2, 2);
  brush(BEAM.shade, 18, 44, 2, 2);
}

function paintLens(brush) {
  paintPart(brush, 12, 29, 4, 16, [METAL.edge, METAL.light, METAL.body]);
  paintPart(brush, 5, 33, 7, 9, [METAL.edge, METAL.light, METAL.body]);
  brush(METAL.light, 6, 36, 6);
  brush(METAL.body, 8, 33, 1, 9);
  brush(DARK, 2, 31, 4, 13);
  brush(BEAM.body, 3, 32, 2, 11);
  brush(BEAM.shade, 3, 39, 2, 4);
  brush(BEAM.core, 1, 34, 2, 7);
  for (let i = 0; i < 12; i++) brush(BEAM.shade, 6 + Math.floor(i / 2), 17 + i); // the film on its way to the lens
}

function paintFeet(brush) {
  paintPart(brush, 11, 49, 46, 3, [METAL.edge, METAL.light, METAL.body]);
  brush(METAL.body, 13, 52, 7, 2);
  brush(METAL.body, 48, 52, 7, 2);
}
