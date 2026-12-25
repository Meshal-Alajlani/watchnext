import { randomFrom } from '../../pixel/chance.js';
import { DARK, LIGHT, PAPER, PLUM, RED, TEAL, WOOD } from '../colors.js';

const TAPES = [
  { body: RED.shade, edge: '#a84f4e', label: PAPER.body },
  { body: TEAL.deep, edge: TEAL.shade, label: PAPER.body },
  { body: WOOD.body, edge: WOOD.edge, label: LIGHT.core },
  { body: PLUM.body, edge: PLUM.light, label: '#b3a6bc' },
  { body: '#120d18', edge: PLUM.body, label: LIGHT.body },
  { body: PAPER.shade, edge: PAPER.body, label: RED.shade },
];
const LYING = { width: 13, height: 3 };

/**
 * Tapes on a board, from the left to the right: groups of the same kind, gaps, and here and there a few that lie flat.
 * @param {{x: number, floor: number, width: number, high: number}} place  high: how tall a tape can be
 */
export function paintTapes(brush, { x, floor, width, high }, seed) {
  const random = randomFrom(seed);
  const between = (from, to) => from + Math.floor(random() * (to - from));
  const end = x + width;
  for (let at = x; at < end - 5; ) {
    const kind = random();
    const tape = TAPES[between(0, TAPES.length)];
    if (kind < 0.16) at += between(4, 9);
    else if (kind < 0.3 && at + LYING.width < end) {
      paintPile(brush, at, floor, between(2, 4), between(0, 6));
      at += LYING.width + 2;
    } else {
      const size = { width: between(3, 5), height: high - between(0, 2) };
      for (let n = between(2, 5); n > 0 && at + size.width <= end; n--, at += size.width) paintSpine(brush, at, floor, size, tape);
    }
  }
}

function paintSpine(brush, x, floor, { width, height }, { body, edge, label }) {
  brush(body, x, floor - height, width, height);
  brush(edge, x, floor - height, 1, height);
  brush(edge, x, floor - height, width);
  if (width > 2) brush(label, x + 1, floor - height + 3, width - 2, Math.min(4, height - 5));
  brush(edge, x + 1, floor - 2, width - 1);
}

function paintPile(brush, x, floor, count, first) {
  for (let i = 0; i < count; i++) {
    const { body, edge, label } = TAPES[(first + i * 2) % TAPES.length];
    const y = floor - LYING.height * (i + 1);
    brush(body, x, y, LYING.width, LYING.height);
    brush(edge, x, y, LYING.width);
    brush(label, x + 3, y + 1, 6);
  }
}

/** A shelf at the wall, with as many boards as fit. */
export function paintShelf(brush, { x, y, width, height }, seed = 12) {
  const boards = Math.max(1, Math.round(height / 20));
  const each = Math.floor(height / boards);
  brush(WOOD.shade, x, y, width, height);
  for (let board = 1; board <= boards; board++) {
    const floor = y + board * each - 3;
    brush(DARK, x + 2, floor - each + 4, width - 4, 2);
    paintTapes(brush, { x: x + 3, floor, width: width - 6, high: each - 6 }, seed + board);
    brush(WOOD.edge, x, floor, width);
    brush(WOOD.body, x, floor + 1, width);
    brush(WOOD.deep, x, floor + 2, width);
  }
  brush(WOOD.edge, x, y, width);
  brush(WOOD.body, x, y + 1, 1, height - 1);
  brush(WOOD.deep, x + width - 1, y + 1, 1, height - 1);
}
