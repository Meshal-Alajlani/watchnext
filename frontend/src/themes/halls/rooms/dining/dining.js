import { roomWith } from '../../hall/room.js';
import { liveAtTable } from './live.js';
import { paintCandelabrum, paintTable } from './table.js';

const TALL = 78;
const STUB = 9; // what fits below the card on a phone

/** The long table, laid for one. The Count's pick for tonight is served, and at night he sits behind it. He never eats. */
export const dining = roomWith({
  name: 'dining',
  half: { wide: 60, narrow: 40 },
  plan: (hall, { hours }) => {
    const { board, width, isWide, middle, foot, wall, lamps } = hall;
    const table = { y: board ? Math.min(board.bottom + 7, foot - 8) : wall - 3 };
    const [left, right] = board ? [board.x, board.right] : [middle - 90, middle + 30];
    const stands = isWide
      ? [left - 34, right + 34].filter((x) => x > 24 && x < width - 24).map((x) => ({ x, y: table.y, high: board ? TALL : 34 }))
      : [middle - 62, middle + 62].map((x) => ({ x, y: table.y + 2, high: STUB }));
    const wicks = stands.flatMap(wicksOf);
    const host = board && hours.isUp ? { x: middle, y: board.y } : null;
    return { ...hall, table, stands, wicks, host, lamps: [...lamps, ...stands.map(({ x, y, high }) => ({ x, y: y - high, reach: high > 40 ? 120 : 52 }))] };
  },
  furnish: (sheet, { table, stands }, light) => {
    paintTable(sheet, table, light);
    stands.forEach((stand) => paintCandelabrum(sheet, stand, wicksOf(stand), light));
  },
  live: liveAtTable,
});

/** Five candles on a tall one, the middle one highest. */
function wicksOf({ x, y, high }) {
  if (high === STUB) return [{ x, y: y - high }];
  return [-16, -8, 0, 8, 16].map((across) => ({ x: x + across, y: y - high + Math.round(Math.abs(across) * 0.6) }));
}
