import { rowsOf } from '../../../pixel/letters.js';
import { shadesOf } from '../../drawing/light.js';

const ROWS = rowsOf('..ww.. ..ww.. ..ng.. ..ng.. .hggd. hggggd hggggd hLLLld hLLLld hggggd hggggd ggggdd .dddd.');
export const BOTTLE = { width: ROWS[0].length, height: ROWS.length };

/** Its glass, for each kind: [the side in the light, the glass, its shade], each from the dark to the light. */
const GLASS = [
  { h: ['#4d1a26', '#a83a40', '#ff8f7a'], g: ['#2e0f1a', '#6d1a28', '#b32a36'], d: ['#1c0a12', '#3d0f1a', '#6d1522'] },
  { h: ['#1f3a34', '#4b8a6a', '#b5e3a8'], g: ['#14241f', '#27543f', '#3f8259'], d: ['#0d1715', '#173228', '#265440'] },
  { h: ['#4a3322', '#b07a3a', '#ffe0a0'], g: ['#2c1d16', '#744a24', '#c07f34'], d: ['#1b120f', '#472c18', '#7d4f22'] },
].map((colors) => ({
  ...Object.fromEntries(Object.entries(colors).map(([letter, shades]) => [letter, shadesOf(shades)])),
  n: shadesOf(colors.h),
}));
const LABEL = { L: shadesOf(['#3d333f', '#94816f', '#e6d3b0']), l: shadesOf(['#2c2530', '#6f5f58', '#ab9478']) };
const WAX = shadesOf(['#2c1a24', '#6e2330', '#c8434a']);
const UNSEEN = { h: '#241b2c', g: '#16101c', d: '#100b15', n: '#241b2c', w: '#1c1420', L: '#241b2c', l: '#1c1420' };
const DIM = Object.fromEntries(Object.entries(UNSEEN).map(([letter, color]) => [letter, shadesOf([color, color, color])]));

/** @param {import('./plan.js').Bottle} bottle */
export function paintBottle(sheet, { x, y, kind, isChosen }, light) {
  const inks = isChosen ? { ...GLASS[kind], ...LABEL, w: WAX } : DIM;
  ROWS.forEach((row, j) => [...row].forEach((letter, i) => letter !== '.' && sheet.put(x + i, y + j, inks[letter][light(x + i, y + j)])));
}
