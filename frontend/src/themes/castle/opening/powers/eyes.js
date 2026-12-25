import { inkOf } from '../../../pixel/colors.js';
import { blend } from './time.js';

const [CLEAR, DARK] = [0, inkOf('#08050c')];
const [SPARK, BRIGHT, BLOOD, DEEP, FAINT] = ['#fc4732', '#d00114', '#7c0719', '#3a0610', '#1e060e'].map(inkOf);
const [BROW, MOONLIT] = ['#16151a', '#40546d'].map(inkOf);
const BIGGEST = 84; // how long one eye is, in our pixels
const LID = { up: 0.035, down: 0.135, closes: 0.4 }; // how far the lids are apart, and how much of the closing the upper one does

/**
 * Where his face is: in the middle, below both places of the poster. Where there is no room below, beside them.
 * @returns {{x: number, y: number, size: number}} the place between his eyes. size: how long one eye is
 */
export function faceFor({ width, height }, from, to) {
  const under = Math.max(from.y + from.height, to.y + to.height) + 114;
  if (under < height - 30) return { x: width / 4, y: under / 2, size: Math.min(BIGGEST, width / 9) };
  const beside = Math.max(from.x + from.width, to.x + to.width) / 2;
  const room = width / 2 - beside;
  const size = Math.min(BIGGEST, height / 5, room / 3);
  return { x: beside + room / 2, y: height / 4 + size * 0.1, size };
}

/**
 * Both eyes at once, because they are mirrored exactly.
 * @param {number} x  this and y are seen from between them
 * @param {number} y
 * @param {{size: number, open: number, look: number, held: number}} eyes  open: 0 to 1. look: where to, -1 left to 1 right.
 *   held: how much he has the poster in his power, 0 to 1
 * @param {number} dot  see paintAround
 * @returns {number} the color there, or 0
 */
export function eyeAt(x, y, { size, open, look, held }, dot) {
  if (open <= 0 || Math.abs(y) > size * 0.6 || Math.abs(x) > size * 1.65) return CLEAR;
  const u = (Math.abs(x) - size * 0.3) / size; // 0 at the nose, 1 at the temple
  if (u < -0.25 || u > 1.25) return CLEAR;
  const at = Math.max(0, Math.min(1, u));
  const slant = size * 0.17 * (1 - 2 * at); // lower at the nose
  const shut = (LID.up + LID.down) * (1 - open);
  const lid = slant + size * (LID.closes * shut - LID.up) * Math.sin(Math.PI * at); // nearly straight: a hunter's
  const under = slant + size * (LID.down - (1 - LID.closes) * shut) * Math.sin(Math.PI * at ** 0.8);

  const browLine = size * (0.17 * (1 - 2 * u) - LID.up * Math.sin(Math.PI * at) + (1 - open) * 0.05);
  const brow = browAt(u, y - browLine, size, open, dot);
  if (brow) return brow;
  if (u < 0 || u > 1 || y < lid || y > under) {
    const away = Math.sqrt((Math.max(0, -u, u - 1) * size) ** 2 + Math.max(0, lid - y, y - under) ** 2);
    return gleamAt(away, size, open, dot);
  }
  if (y < lid + 1.5) return DEEP;

  const high = (2 * y - lid - under) / (under - lid); // -1 at the upper lid, 1 at the lower
  const pupil = Math.max(1.1, blend(1.6, 3.5, held) * (1 - 0.7 * high * high) * Math.min(1, size / 60));
  if (Math.abs(u - 0.5 - Math.sign(x) * look * 0.24) * size < pupil) return DARK;
  const shade = u + (dot - 0.5) * 0.22 + (y < lid + size * 0.05 ? 0.2 : 0); // darker toward the temple and under the lid
  if (shade < 0.36) return SPARK;
  return shade < 0.72 ? BRIGHT : BLOOD;
}

/** His brow, just above the eye and thickest at the nose. The moon shines on it from above, his eyes from below. */
function browAt(u, y, size, open, dot) {
  if (u < -0.16 || u > 1.1) return CLEAR;
  const k = size / BIGGEST;
  const bottom = -2 - 2 * k;
  const thick = Math.max(2, (u < 0 ? blend(9, 2, -u / 0.16) : blend(9, 3, u)) * k);
  if (y > bottom || y < bottom - thick || open * 5 < dot) return CLEAR; // it's there before the eyes, or they would look like a smile
  if (y > bottom - 1) return BLOOD;
  return y < bottom - thick + 1 ? MOONLIT : BROW;
}

/** The dark around his eyes is a little red. away: how far from the eye */
function gleamAt(away, size, open, dot) {
  if (away < size * 0.04 && dot < open) return DEEP;
  return (1 - away / (size * 0.3)) * open * 0.7 > dot ? FAINT : CLEAR;
}
