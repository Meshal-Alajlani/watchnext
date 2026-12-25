import { roomWith } from '../../hall/room.js';
import { paintBoard } from './board.js';
import { countComing } from './coming.js';
import { liveWithBells } from './live.js';

const COUNT = { wide: 5, narrow: 3 };
const EVERY = { wide: 26, narrow: 27 };

/** The bells for the servants, on springs. One for each of the next releases, and the first one can hardly wait. */
export const bells = roomWith({
  name: 'bells',
  half: { wide: 70, narrow: 44 },
  plan: (hall) => {
    const { middle, top, wall, isWide, half, lamps } = hall;
    const [count, every] = isWide ? [COUNT.wide, EVERY.wide] : [COUNT.narrow, EVERY.narrow];
    const board = { x: middle - half + 2, right: middle + half - 1, y: isWide ? Math.max(top + 6, wall - 52) : top + 3 };
    const coming = countComing();
    const row = Array.from({ length: count }, (_, i) => ({ x: middle + Math.round((i - (count - 1) / 2) * every), y: board.y + 5, isUsed: i < coming }));
    return { ...hall, board, row, lamps: [...lamps, { x: middle, y: board.y + 14, reach: half * 1.45 }] };
  },
  furnish: paintBoard,
  live: liveWithBells,
});
