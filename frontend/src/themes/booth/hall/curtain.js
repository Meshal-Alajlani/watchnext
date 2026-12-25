import { hasDot, randomFrom } from '../../pixel/chance.js';
import { BEAM, CLOTH } from '../colors.js';

const TONES = [CLOTH.deep, CLOTH.shade, CLOTH.body, CLOTH.lit];
/** Across one fold: from here on it has this tone. */
const FOLD = [[0.92, 1], [0.8, 3], [0.42, 2], [0.2, 1], [0, 0]];
const HEM = 3; // how much of the lower edge goes up and down

/**
 * A heavy curtain. Every fold goes from deep shadow to an edge that catches the light, and the light comes from one side.
 * @param {{x: number, y: number, width: number, height: number}} area
 * @param {object} [look]
 * @param {number} [look.seed]
 * @param {'left'|'right'} [look.lightFrom]
 * @param {boolean} [look.hasHem]     it ends above the floor
 * @param {number} [look.brightness]  less than 1: farther from the light
 * @param {number} [look.fold]        how wide a fold is
 */
export function paintCurtain(brush, { x, y, width, height }, { seed = 3, lightFrom = 'right', hasHem = true, brightness = 1, fold = 5 } = {}) {
  const partAcross = foldsOf(width, fold, seed);
  for (let j = 0; j < height; j++) {
    const sway = Math.round(Math.sin((j / 64) * Math.PI * 2 + seed) * 0.9);
    for (let i = 0; i < width; i++) {
      const at = (lightFrom === 'right' ? i : width - 1 - i) + sway;
      const part = partAcross(at);
      if (hasHem && j >= height - HEM + Math.round(Math.sin(part * Math.PI) * 2)) continue;
      const away = 1 - at / width; // from the light
      const dim = 1 - brightness + away * 0.8 + (j < 5 ? 0.35 : 0) + (j / height) * 0.25;
      let tone = FOLD.find(([from]) => part >= from)?.[1] ?? 0;
      if (tone === 3 && away > 0.45) tone = 2;
      if (hasDot(i, j, (dim - 0.6) * 4)) tone--;
      if (hasDot(i + 1, j + 2, (dim - 1.05) * 4)) tone--;
      if (hasHem && (j === height - 6 || j === height - 5)) tone--; // the seam
      brush(TONES[Math.max(0, tone)], x + i, y + j);
    }
  }
}

/** Returns a function that says where in its fold a place is: 0 to 1. */
function foldsOf(width, size, seed) {
  const random = randomFrom(seed);
  const folds = [];
  for (let from = -2; from < width + 4; from += folds.at(-1).width) {
    folds.push({ from, width: size + Math.floor(random() * size * 0.8) });
  }
  return (at) => {
    const fold = folds.findLast(({ from }) => from <= at) ?? folds[0];
    return (at - fold.from + 0.5) / fold.width;
  };
}

/** The short curtain above a screen: cloth in bows on a rail, with a fringe. bow: about how wide one is */
export function paintPelmet(brush, { x, y, width, deep = 9, bow = 20 }) {
  const bows = Math.max(1, Math.round(width / bow));
  const partOf = (i) => (((i + 0.5) * bows) / width) % 1;
  const ends = Array.from({ length: width }, (_, i) => Math.round((deep - 4) * Math.sqrt(1 - (2 * partOf(i) - 1) ** 2)) + 3);
  ends.forEach((end, i) => {
    const beside = Math.min(ends[i - 1] ?? end, ends[i + 1] ?? end);
    for (let j = 1; j < end; j++) brush(bowColor(partOf(i), end - j, j >= beside), x + i, y + j);
  });
  brush(BEAM.shade, x, y, width);
}

/** up: from the lower edge */
function bowColor(part, up, isEdge) {
  if (up === 1 || isEdge) return BEAM.shade;
  if (up === 2 || part < 0.1 || part > 0.9) return CLOTH.deep;
  if ((up + 1) % 4 === 0 || part > 0.78) return CLOTH.shade;
  return up % 4 === 1 && part > 0.22 && part < 0.5 ? CLOTH.lit : CLOTH.body;
}
