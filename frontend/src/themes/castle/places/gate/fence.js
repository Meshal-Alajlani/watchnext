import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { WINGS } from '../../bat.js';
import { lightOf, shadesOf } from '../../drawing/light.js';
import { paintStones } from '../../drawing/stones.js';
import { PILLAR } from './plan.js';

const IRON = shadesOf(['#08050b', '#1c1119', '#40262a']);
const EDGE = shadesOf(['#3a2d4d', '#6b4a4a', '#c08a55']);
const COPING = shadesOf(['#54476e', '#7d5d62', '#c9935c']);
const EVERY = 6; // from one bar to the next
const RING = 5; // of iron, in the wings of the gate
const REACH = 34; // of a lantern's light on the stones

/** The fence in front of everything: a low wall over the whole width, the iron bars on it, the pillars and the gate. */
export function paintFence(plan) {
  const { width, foot, wall, lanterns, pillars } = plan;
  const sheet = new PixelSheet(width, foot);
  const light = lightOf(lanterns.filter((lantern) => lantern.isLit && lantern.isBig).map(({ x, y }) => ({ x, y, reach: REACH })));
  paintBars(sheet, plan, light);
  paintGate(sheet, plan, light);
  paintStones(sheet, { x: 0, y: wall + 2, width, height: foot - wall - 2 }, { light, foot });
  for (let x = 0; x < width; x++) {
    sheet.put(x, wall, COPING[light(x, wall)]);
    sheet.put(x, wall + 1, IRON[light(x, wall)]);
  }
  pillars.forEach((pillar) => paintPillar(sheet, pillar, plan, light));
  return sheet;
}

function paintPillar(sheet, { x, top }, { wall }, light) {
  paintStones(sheet, { x, y: top, width: PILLAR, height: wall + 6 - top }, { light, stone: { width: 7, height: 5 } });
  for (let y = top; y < wall + 6; y++) sheet.put(x, y, EDGE[light(x, y)]);
  sheet.box(x - 1, wall + 5, PILLAR + 2, 1, inkOf('#110c18'));
  for (let i = -2; i < PILLAR + 2; i++) {
    sheet.put(x + i, top - 2, COPING[light(x + i, top)]);
    sheet.put(x + i, top - 1, IRON[light(x + i, top)]);
  }
}

function paintBars(sheet, { width, wall, bars, gate, fenceFrom }, light) {
  for (let x = fenceFrom; x < width; x++) {
    if (x >= gate.x && x < gate.right) continue;
    if ((x - gate.x + 600) % EVERY === 3) paintBar(sheet, x, wall - bars, wall, light);
    paintRails(sheet, x, wall - bars, wall, light);
  }
}

/** A bar with the head of a spear. */
function paintBar(sheet, x, top, bottom, light) {
  for (let y = top; y < bottom; y++) sheet.put(x, y, EDGE[light(x, y)]);
  sheet.box(x - 1, top + 2, 3, 2, IRON[1]);
  sheet.put(x - 1, top + 2, EDGE[light(x, top)]);
  sheet.put(x, top + 2, EDGE[light(x, top)]);
  sheet.box(x + 1, top + 4, 1, bottom - top - 4, IRON[0]);
}

function paintRails(sheet, x, top, bottom, light) {
  for (const y of [top + 6, bottom - 4]) {
    sheet.put(x, y, EDGE[light(x, y)]);
    sheet.put(x, y + 1, IRON[0]);
  }
}

/** Two wings that rise towards the middle, where a bat of iron sits on them. */
function paintGate(sheet, { gate: { x: left, right, top }, wall }, light) {
  const middle = (left + right) >> 1;
  const half = (right - left) / 2;
  const topAt = (x) => Math.round(top + 9 * (Math.abs(x - middle) / half) ** 1.7);
  for (let x = left; x < right; x++) {
    const high = topAt(x);
    const fromMiddle = Math.abs(x - middle);
    if (fromMiddle % EVERY === 3) paintBar(sheet, x, high - 4, wall, light);
    if (fromMiddle < 1) for (let y = high; y < wall; y++) sheet.put(x, y, IRON[0]);
    if (fromMiddle === 1) for (let y = high; y < wall; y++) sheet.put(x, y, EDGE[light(x, y)]);
    sheet.box(x, high + 1, 1, 2, IRON[0]);
    sheet.put(x, high, EDGE[light(x, high)]);
    paintRails(sheet, x, wall - 20, wall, light);
  }
  for (const side of [-1, 1]) paintRing(sheet, middle + side * 12, wall - 11, light);
  WINGS[1].forEach((row, j) => [...row].forEach((letter, i) => letter !== '.' && sheet.put(middle - (row.length >> 1) + i, top - 7 + j, letter === 'e' ? inkOf('#ff4a45') : IRON[0])));
  WINGS[1].forEach((row, j) => [...row].forEach((letter, i) => {
    if (letter === '#' && WINGS[1][j - 1]?.[i] !== '#') sheet.put(middle - (row.length >> 1) + i, top - 7 + j, EDGE[light(middle, top)]);
  }));
}

/** A ring of iron between the two rails, and nothing in it. */
function paintRing(sheet, middleX, middleY, light) {
  for (let y = -RING; y <= RING; y++) {
    for (let x = -RING; x <= RING; x++) {
      const distance = Math.hypot(x, y);
      if (distance < RING + 0.4) sheet.put(middleX + x, middleY + y, distance > RING - 0.8 ? EDGE[light(middleX, middleY)] : 0);
    }
  }
}
