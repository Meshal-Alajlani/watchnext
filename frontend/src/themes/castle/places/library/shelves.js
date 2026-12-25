import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { shadesOf } from '../../drawing/light.js';
import { paintBoard, paintPost, shade } from '../../drawing/wood.js';

const ROOM = ['#07050a', '#0b0810', '#0f0a13'].map(inkOf); // the ceiling is lost in the dark
const BACK = shadesOf(['#080509', '#120b0e', '#1e120f']);
const BOOKS = [
  ['#2b1019', '#5b1b23', '#a83c37'], ['#121b1c', '#27423b', '#4d7a5a'], ['#2a1c19', '#614327', '#b98948'],
  ['#1d1528', '#3d2f56', '#735f93'], ['#241a26', '#5b4a4c', '#c0a88b'], ['#1f0f18', '#401622', '#7d2633'],
].map(shadesOf);
const ROW = 16; // from one board to the next
const POST = 2;

/** The dark room behind everything. */
export function paintRoom(sheet, { width, wall }) {
  for (let y = 0; y < wall + 2; y++) {
    const at = Math.min(1.99, (y / wall) * 2.4);
    const step = Math.floor(at);
    for (let x = 0; x < width; x++) sheet.put(x, y, ROOM[step + (hasDot(x, y, (at - step - 0.5) * 2.5) ? 1 : 0)]);
  }
}

/** One shelf, from the floor to its carved top, full of books. */
export function paintShelf(sheet, { x, top, bottom, width, seed }, light) {
  const random = randomFrom(seed);
  shade(sheet, { x, y: top, width, height: bottom - top }, BACK, light);
  for (let board = bottom; board > top + 6; board -= ROW) {
    paintBooks(sheet, { x: x + POST, right: x + width - POST, board, room: Math.min(ROW, board - top - 3) - 3 }, light, random);
    paintBoard(sheet, { x, y: board - 1, width, height: 2 }, light);
  }
  for (const post of [x, x + width - POST]) paintPost(sheet, { x: post, y: top, width: POST, height: bottom - top }, light);
  paintBoard(sheet, { x: x - 1, y: top - 3, width: width + 2, height: 3 }, light);
}

function paintBooks(sheet, { x: from, right, board, room }, light, random) {
  let color = 0;
  for (let x = from; x < right; ) {
    const wide = Math.min(right - x, 2 + Math.floor(random() * 3));
    color = (color + 1 + Math.floor(random() * (BOOKS.length - 1))) % BOOKS.length; // never the same one twice
    const high = Math.max(5, Math.round(room * (0.68 + random() * 0.3)));
    if (random() < 0.08) x += 2; // somebody took one
    else paintBook(sheet, { x, y: board - 1 - high, wide, high }, BOOKS[color], light, random() < 0.45);
    x += wide;
  }
}

function paintBook(sheet, { x, y, wide, high }, inks, light, hasBand) {
  for (let j = 0; j < high; j++) {
    for (let i = 0; i < wide; i++) {
      const bright = light(x + i, y + j);
      const isShade = wide > 1 && i === wide - 1;
      const isBand = hasBand && (j === 2 || j === high - 3);
      sheet.put(x + i, y + j, inks[Math.max(0, Math.min(2, bright + (isBand ? 1 : 0) - (isShade ? 1 : 0)))]);
    }
  }
  sheet.box(x + wide - 1, y, 1, high, inks[0]);
}
