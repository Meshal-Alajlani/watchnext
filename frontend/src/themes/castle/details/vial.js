import { dab } from '../../pixel/effect.js';
import { openSeasonLine } from '../../pixel/seasonLine.js';
import { BLOOD } from '../colors.js';

const EMPTY = '#1a1223';
const FALLS = [-7, -4, -1]; // where the new drop is, step by step
const SPLASH = FALLS.length;

/**
 * The season as a vial that fills up: every episode seen is one more drop. In a long season several share a mark.
 * @param {HTMLElement} line
 * @param {import('../castle.js').Dress} dress  the glass has the color of its edges
 */
export const fillVial = (line, { material: { rim } }) =>
  openSeasonLine(line, {
    heights: { high: 14, low: 5 }, markRoom: 6, steps: FALLS.length + 1, pause: 75, draw: (pen, season) => drawVial(pen, season, rim),
  });

function drawVial(pen, { width, height, isLow, count, done, share, step }, glass) {
  const thick = isLow ? 3 : 4; // the inside of the glass
  const top = height - thick - 1;
  const levelAt = (episodes) => Math.round(((width - 2) * episodes) / count);
  const isFalling = step >= 0 && step < SPLASH;
  const level = levelAt(isFalling ? done - 1 : done);

  dab(pen, glass, 1, top - 1, width - 2);
  dab(pen, glass, 1, height - 1, width - 2);
  dab(pen, glass, 0, top, 1, thick);
  dab(pen, glass, width - 1, top, 1, thick);
  dab(pen, EMPTY, 1, top, width - 2, thick);
  dab(pen, BLOOD.body, 1, top, level, thick);
  dab(pen, BLOOD.bright, 1, top, Math.max(0, level - 1), 1);
  dab(pen, BLOOD.deep, 1, height - 2, level);
  for (let mark = share; mark < count; mark += share) {
    const x = 1 + levelAt(mark);
    dab(pen, x < level ? BLOOD.deep : glass, x, height - 3, 1, 2);
  }
  if (!isLow && isFalling) drawDrop(pen, Math.max(2, levelAt(done) - 2), top + FALLS[step]);
  if (step === SPLASH) dab(pen, BLOOD.bright, Math.max(1, level - 3), top - (isLow ? 0 : 2), 1);
  if (step === SPLASH) dab(pen, BLOOD.bright, Math.min(width - 2, level + 1), top - (isLow ? 0 : 3), 1);
}

function drawDrop(pen, x, y) {
  dab(pen, BLOOD.bright, x + 1, y - 2);
  dab(pen, BLOOD.bright, x, y - 1, 3, 2);
  dab(pen, BLOOD.body, x, y, 3, 1);
}
