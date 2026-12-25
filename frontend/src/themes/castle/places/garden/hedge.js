import { randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';

const LEAVES = ['#0a0f10', '#101b18', '#182a22', '#25402e'].map(inkOf); // from the inside to the top
const LEAF = [[0, 0], [1, 0], [2, 0], [1, 1]];

/** The hedge, leaf by leaf: dark inside, and lighter where the sky reaches it. */
export function paintHedge(sheet, { width, wall, hedgeFrom, hedgeAt }) {
  const random = randomFrom(44);
  for (let x = hedgeFrom; x < width; x++) sheet.box(x, wall - Math.max(0, hedgeAt(x) - 1), 1, hedgeAt(x) + 2, LEAVES[0]);
  for (let layer = 1; layer < LEAVES.length; layer++) {
    const leaves = (width - hedgeFrom) * [0, 2.1, 1.1, 0.42][layer];
    for (let n = 0; n < leaves; n++) {
      const x = hedgeFrom + Math.floor(random() * (width - hedgeFrom));
      const high = hedgeAt(x);
      const y = wall - high + Math.floor(random() ** layer * high * (1.15 - layer * 0.24));
      for (const [i, j] of LEAF) if (hedgeAt(x + i) > 0) sheet.put(x + i, y + j, LEAVES[layer]);
    }
  }
}
