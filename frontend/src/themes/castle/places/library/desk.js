import { hasDot, wavesFrom } from '../../../pixel/chance.js';
import { rowsOf } from '../../../pixel/letters.js';
import { FLAME, FLOORS } from '../../colors.js';
import { shadesOf } from '../../drawing/light.js';

const WOOD = shadesOf(['#1a1016', '#2f1c1a', '#523122']);
const GRAIN = shadesOf(['#130b10', '#241514', '#3f2519']);
const EDGE = shadesOf(['#3c2a36', '#7a5034', '#cf9450']);
const ROOM = shadesOf(FLOORS)[0];
const FADE = 12;
const OPEN_BOOK = rowsOf('..pppp...pppp.. .pppppp.pppppp. pplllppppplllpp pppppppspppppp. ccccccccccccccc');
const PAPER = { p: '#cbb79c', l: '#8f7a68', s: '#6b5648', c: '#4a1a22' };

/** The desk in front, where the search field lies, with the candles and an open book. */
export function paintDesk(sheet, { width, foot, wall, candles, window }, light) {
  const grain = wavesFrom(71);
  for (let y = wall; y < foot; y++) {
    for (let x = 0; x < width; x++) {
      const isGrain = (Math.floor(y + grain(x / 26) * 5) % 4 === 0) !== hasDot(x, y, 0.06);
      const isLost = hasDot(x, y, 1 - (foot - y) / FADE);
      sheet.put(x, y, isLost ? ROOM : (y === wall ? EDGE : isGrain ? GRAIN : WOOD)[light(x, y)]);
    }
  }
  candles.forEach(({ x, y }) => paintCandle(sheet, x, y, wall));
  sheet.stamp(OPEN_BOOK, window.x + 6, wall - 4, PAPER);
}

function paintCandle(sheet, x, top, bottom) {
  const [wax, shade, dish] = shadesOf([FLAME.wax, FLAME.waxShade, '#5a4152']);
  sheet.box(x - 1, top, 3, bottom - top, wax);
  sheet.box(x + 1, top + 1, 1, bottom - top - 1, shade);
  sheet.put(x - 1, top + 2, shade);
  sheet.box(x - 3, bottom - 1, 7, 1, dish);
}
