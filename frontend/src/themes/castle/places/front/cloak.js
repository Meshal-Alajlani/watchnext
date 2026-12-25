import { inkOf } from '../../../pixel/colors.js';
import { rowsOf } from '../../../pixel/letters.js';

const LINING = ['#5a101d', '#470c18', '#681422', '#3a0a14']; // its folds
const CLOTH = '#060409';
const RIM = '#54476e';
const HAND = rowsOf('.ww.. www.w wwwww .wwww ..www');
const FOLDS = 26; // over half a circle around his neck

/**
 * The Count holds his cloak open around the card: its corners are in his hands, and its hem has the points of a bat's wing.
 * What shows of it beside the card is the red lining.
 */
export function paintCloak(sheet, plan) {
  const shape = shapeOf(plan);
  const { neck, left, right, top, bottom, topAt, hemAt, sideAt } = shape;
  const [cloth, rim, ...lining] = [CLOTH, RIM, ...LINING].map(inkOf);
  const isInside = (x, y) => x >= left + sideAt(y) && x <= right - sideAt(y) && y >= topAt(x) && y <= hemAt(x);

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (!isInside(x, y)) continue;
      const isEdge = (by) => !isInside(x - by, y) || !isInside(x + by, y) || !isInside(x, y - by) || !isInside(x, y + by);
      const fold = Math.floor((Math.atan2(y - neck.y, x - neck.x) / Math.PI) * FOLDS + FOLDS * 2);
      sheet.put(x, y, isEdge(1) ? rim : isEdge(3) ? cloth : lining[fold % lining.length]);
    }
  }
  sheet.stamp(HAND, left + 1, topAt(left) + 1, { w: '#b3a0ac' });
  sheet.stamp(HAND.map((row) => [...row].reverse().join('')), right - HAND[0].length, topAt(right) + 1, { w: '#b3a0ac' });
}

function shapeOf({ board, isWide, width, moon }) {
  const reach = Math.max(5, Math.min(30, board.x - 1, width - board.right - 1));
  const [left, right] = [board.x - reach, board.right + reach];
  const [raised, hangs] = reach > 20 ? [17, 16] : [8, 10]; // how far over and below the card
  const neck = { x: moon.x, y: board.y - 4 };
  const top = neck.y - raised;
  const bottom = board.bottom + hangs;
  const point = (right - left) / Math.max(4, Math.round((right - left) / 42)); // from one tip of the hem to the next
  return {
    neck,
    left,
    right,
    top,
    bottom,
    /** From his neck, the upper edge rises towards both hands. */
    topAt: (x) => neck.y - Math.round(raised * (Math.abs(x - neck.x) / (x < neck.x ? neck.x - left : right - neck.x)) ** 2.4),
    hemAt: (x) => bottom - Math.round(Math.sin((((x - left) % point) / point) * Math.PI) * (isWide ? 10 : 6)),
    /** Both sides are pulled in a little. */
    sideAt: (y) => Math.round(Math.sin(((y - top) / (bottom - top)) * Math.PI) * reach * 0.36),
  };
}
