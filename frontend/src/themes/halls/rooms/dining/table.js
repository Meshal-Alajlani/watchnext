import { hasDot } from '../../../pixel/chance.js';
import { FLAME } from '../../../castle/colors.js';
import { shadesOf } from '../../../castle/drawing/light.js';
import { GILT, GILT_SHADE } from '../../colors.js';

const LINEN = shadesOf(['#1c1411', '#5a463b', '#b7a18b']);
const FOLD = shadesOf(['#16100d', '#3d2e27', '#826f60']);
const SHINES_FROM = 44; // so high is the middle of the light on it
const EDGE = 3; // so much of it lies on the table
const [WAX, WAX_SHADE] = shadesOf([FLAME.wax, FLAME.waxShade]);
const CANDLE = 7;

/** From one end of the room to the other, with a white cloth that hangs down in folds. */
export function paintTable(sheet, { y }, light) {
  for (let x = 0; x < sheet.width; x++) {
    const isFold = Math.sin(x / 2.9) + Math.sin(x / 7.3 + 2) * 0.8 > 0.75;
    for (let row = y; row < sheet.height; row++) {
      const down = row - y;
      const shade = Math.max(light(x, y), light(x, y - SHINES_FROM));
      if (down < EDGE) sheet.put(x, row, LINEN[shade]);
      else sheet.put(x, row, (isFold || down === EDGE ? FOLD : LINEN)[Math.max(0, shade - (hasDot(x, row, (down / (sheet.height - y)) * 1.5) ? 1 : 0) - (shade === 2 && down > 9 ? 1 : 0))]);
    }
  }
}

/** @param {{x: number, y: number, high: number}} stand  y: what it stands on @param {{x: number, y: number}[]} wicks */
export function paintCandelabrum(sheet, { x, y, high }, wicks, light) {
  if (wicks.length > 1) {
    sheet.box(x - 1, y - high + CANDLE, 3, high - CANDLE, GILT_SHADE[2]);
    sheet.box(x - 1, y - high + CANDLE, 1, high - CANDLE, GILT[2]);
    for (const down of [0.45, 0.72]) sheet.box(x - 2, Math.round(y - high * (1 - down)), 5, 3, GILT[1]);
    sheet.box(x - 6, y - 2, 13, 2, GILT[light(x, y)]);
    sheet.box(x - 3, y - 4, 7, 2, GILT_SHADE[light(x, y)]);
  }
  for (const wick of wicks) {
    if (wick.x !== x) paintArm(sheet, { x, y: y - high + CANDLE + 18 }, { x: wick.x, y: wick.y + CANDLE });
    sheet.box(wick.x - 1, wick.y, 3, CANDLE, WAX);
    sheet.box(wick.x + 1, wick.y + 1, 1, CANDLE - 1, WAX_SHADE);
    sheet.box(wick.x - 2, wick.y + CANDLE, 5, 1, GILT[2]);
  }
}

/** It swings out from the middle and up to its candle. */
function paintArm(sheet, from, to) {
  const wide = to.x - from.x;
  for (let i = 0; i <= 40; i++) {
    const turn = (i / 40) * (Math.PI / 2);
    sheet.put(Math.round(from.x + Math.sin(turn) * wide), Math.round(to.y + 1 + Math.cos(turn) * (from.y - to.y - 1)), GILT[i > 20 ? 2 : 1]);
  }
}
