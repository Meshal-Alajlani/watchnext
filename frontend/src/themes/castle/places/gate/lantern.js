import { dab } from '../../../pixel/effect.js';
import { rowsOf, spriteOf } from '../../../pixel/letters.js';
import { FLAME } from '../../colors.js';

const BIG = rowsOf('...r... ..iii.. .iiiii. iiiiiii .igggi. .igggi. .igggi. .igggi. iiiiiii ..iii..');
const COLORS = { i: '#120c17', r: '#54476e' };
const [DARK, LIT] = ['#251a2f', '#c9742f'].map((glass) => spriteOf(BIG, { ...COLORS, g: glass, i: glass === '#251a2f' ? '#0b0710' : '#1d1014' }));

/** @param {import('./plan.js').Lantern} lantern */
export function drawLantern(pen, { x, y, isBig }, isLit, frame) {
  if (isBig) {
    pen.drawImage(isLit ? LIT : DARK, x - 3, y - 9);
    if (!isLit) return;
    dab(pen, FLAME.body, x - 1, y - 5, 3, 3);
    dab(pen, FLAME.core, x, y - 4 - (frame % 5 === 0 ? 1 : 0), 1, 3);
    return;
  }
  dab(pen, '#0b0710', x, y - 4, 1, 5);
  dab(pen, isLit ? FLAME.body : '#2f2338', x - 1, y - 5, 2, 2);
  if (isLit) dab(pen, FLAME.core, x, y - 5);
}
