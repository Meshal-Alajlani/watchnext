import { hasDot, randomFrom } from '../../pixel/chance.js';
import { BEAM, CLOTH, DARK } from '../colors.js';
import { paintCurtain, paintPelmet } from './curtain.js';

const CURTAIN = 13;
const GLOW = 30; // how far the light of a far screen reaches

/** A screen at the other end of the hall, between its curtains. It is brightest in the middle. */
export function paintFarScreen(brush, { x, y, width, height }) {
  paintGlow(brush, { x, y, width, height });
  brush(DARK, x - 3, y - 3, width + 6, height + 6);
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const away = Math.hypot((i - width / 2) / (width / 2), (j - height / 2) / (height / 2));
      const dots = [0.76, 0.94, 1.1, 1.26].findIndex((edge) => away < edge);
      brush(hasDot(x + i, y + j, (dots < 0 ? 4 : dots) / 4) ? BEAM.body : BEAM.core, x + i, y + j);
    }
  }
  const side = { y: y - 2, width: CURTAIN, height: height + 8 };
  paintCurtain(brush, { ...side, x: x - CURTAIN }, { seed: 7 });
  paintCurtain(brush, { ...side, x: x + width }, { seed: 7, lightFrom: 'left' });
  paintPelmet(brush, { x: x - CURTAIN - 1, y: y - 6, width: width + 2 * CURTAIN + 2, bow: 18 });
  brush(BEAM.shade, x - 15, y + height + 4, width + 30); // the stage
  brush(CLOTH.deep, x - 15, y + height + 5, width + 30, 3);
}

/** On the walls around it. */
function paintGlow(brush, { x, y, width, height }) {
  for (let j = Math.max(0, y - GLOW); j < y + height + GLOW; j++) {
    for (let i = x - GLOW; i < x + width + GLOW; i++) {
      const away = Math.hypot(Math.max(x - i, 0, i - x - width) * 1.2, Math.max(y - j, 0, (j - y - height) * 0.8));
      if (away < 28 && hasDot(i, j, away < 20 ? 0.62 : 0.25)) brush(BEAM.deep, i, j);
    }
  }
}

/**
 * The light on its way through the dark, in three hard bands, with some dust in it.
 * @param {{x: number, y: number}} lens
 * @param {{x: number, top: number, bottom: number}} target  where it falls
 */
export function paintBeam(brush, lens, target) {
  const way = Math.sign(target.x - lens.x);
  const length = Math.abs(target.x - lens.x);
  const edgesAt = (part) => [lens.y - 3 + (target.top - lens.y + 3) * part, lens.y + 3 + (target.bottom - lens.y - 3) * part];
  for (let step = 0; step < length; step++) {
    const x = lens.x + step * way;
    const [top, bottom] = edgesAt(step / length);
    for (let y = Math.ceil(top); y <= bottom; y++) {
      const away = Math.abs((y - top) / (bottom - top) - 0.5) * 2;
      if (hasDot(x, y, away < 0.36 ? 0.5 : away < 0.72 ? 0.25 : 0.12)) brush(away < 0.36 ? BEAM.body : BEAM.shade, x, y);
    }
  }
  const random = randomFrom(11);
  for (let i = 0; i < 8; i++) {
    const part = 0.2 + random() * 0.6;
    const [top, bottom] = edgesAt(part);
    brush(BEAM.core, lens.x + length * part * way, (top + bottom) / 2 + (random() - 0.5) * (bottom - top) * 0.6);
  }
}

/**
 * The screen that a heading stands on. Around the words it is plain, so they are easy to read; the light of the projector
 * is the bright part, and everything beside it is darker.
 * @param {{x: number, y: number, width: number, height: number}} screen
 * @param {import('../../pixel/page.js').Area[]} words
 * @param {{x: number, y: number}|null} lens  it looks to the left. null: the light comes from behind us
 */
export function paintTitleScreen(brush, screen, words, lens) {
  const [right, bottom] = [screen.x + screen.width, screen.y + screen.height];
  brush(BEAM.core, screen.x, screen.y, screen.width, screen.height);
  for (let y = screen.y; y < bottom; y++) {
    for (let x = screen.x; x < right; x++) {
      const beam = lens ? placeInBeam(lens, x, y) : null;
      if (beam !== null && beam < 1) {
        if (beam < 0.55) brush(BEAM.white, x, y);
        continue;
      }
      const away = distanceToWords(words, x, y);
      const dark = lens ? (away - 4) / 16 : Math.min((away - 4) / 16, (x - right + 40) / 40);
      if (hasDot(x, y, Math.round(dark * 4) / 4)) brush(BEAM.body, x, y);
      if (lens && away > 26 && hasDot(x + 1, y + 1, away < 40 ? 0.25 : 0.5)) brush(BEAM.shade, x, y);
    }
  }
}

/** 0 in the middle of the light, 1 at its edge. null behind the lens */
function placeInBeam(lens, x, y) {
  return x < lens.x ? Math.abs(y - lens.y) / (4 + (lens.x - x) * 0.26) : null;
}

const distanceToWords = (words, x, y) =>
  Math.min(...words.map((area) => Math.hypot(Math.max(area.x - x, 0, x - area.right), Math.max(area.y + 4 - y, 0, y - area.bottom) * 0.9)));
