import { pointedEdge } from '../../../castle/drawing/window.js';
import { hasDot } from '../../../pixel/chance.js';
import { GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';
import { roomWith } from '../../hall/room.js';
import { liveAtDoor } from './live.js';

const HINGES = [0.42, 0.8]; // how far down
const FRAME = 4;
const PLANK = 7;

/**
 * The great door from the inside, with a bar across it. It keeps the night out, for now. Where a page has no heading of its
 * own, only a corridor is seen.
 */
export const door = roomWith({
  name: 'door',
  half: { wide: 36, narrow: 32 },
  plan: (hall) => {
    const { middle, top, wall, half, isSlim, board, isWide, candles, lamps } = hall;
    if (isSlim) return { ...hall, leaf: null };
    const leaf = board
      ? { x: middle, top: Math.max(34, board.y - 34), bottom: wall, half: isWide ? Math.min(150, ((board.right - board.x) >> 1) + 26) : 92 }
      : { x: middle, top, bottom: wall, half: half - FRAME };
    const beside = board && isWide ? [-1, 1].map((side) => ({ x: middle + side * (leaf.half + 26), y: leaf.top + 96 })) : [];
    const shines = (board ? [-1, 1] : [-1, 0, 1]).map((side) => ({ x: middle + side * half, y: leaf.top + 20, reach: board ? 110 : 60 }));
    return { ...hall, leaf, candles: [...candles, ...beside], lamps: [...lamps, ...shines, ...beside.map((candle) => ({ ...candle, reach: 96 }))] };
  },
  furnish: (sheet, { leaf }, light) => leaf && paintLeaves(sheet, leaf, light),
  live: liveAtDoor,
});

function paintLeaves(sheet, { x: middle, top, bottom, half }, light) {
  const high = bottom - top;
  for (let y = top - FRAME; y < bottom; y++) {
    const outer = pointedEdge(y - top + FRAME, half + FRAME, high + FRAME);
    const inner = y < top ? -1 : pointedEdge(y - top, half, high);
    const isHinge = HINGES.some((down) => Math.abs(y - top - high * down) < 1.6);
    for (let x = -outer; x <= outer; x++) {
      const across = Math.abs(x);
      const shade = light(middle + x, y);
      if (across > inner) sheet.put(middle + x, y, (across === outer || across === inner + 1 ? GILT_SHADE : PANEL)[shade]);
      else if (across === 0) sheet.put(middle, y, GROOVE[0]);
      else if (isHinge && across > half * 0.35) sheet.put(middle + x, y, across % 6 === 0 ? GILT[shade] : GILT_SHADE[shade]);
      else sheet.put(middle + x, y, (across % PLANK === 0 ? GROOVE : PANEL)[Math.max(0, shade - (hasDot(x + 300, y, 0.12) ? 1 : 0))]);
    }
  }
}
