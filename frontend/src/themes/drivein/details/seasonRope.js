import { dab } from '../../pixel/effect.js';
import { openSeasonLine } from '../../pixel/seasonLine.js';
import { SUN } from '../palettes.js';

const SEEN = { rope: SUN, shade: '#8a5a1e' };
const AHEAD = { rope: '#4a5a90', shade: '#222c4e', peg: '#5d6ca0' };
const HOP = [2, 1]; // how high the new flag is, step by step

/**
 * The season as a rope: a flag for each episode seen, and a peg for each of the others. In a long season several
 * episodes share one. A new flag hops onto the rope.
 */
export const hangRope = (line) =>
  openSeasonLine(line, { heights: { high: 11, low: 5 }, markRoom: 6, steps: HOP.length, pause: 70, draw: drawRope });

function drawRope(pen, { width, height, isLow, count, done, share, step }) {
  const ropeAt = (x) => height - 2 - Math.floor((x / width) * (isLow ? 1 : 3));
  const reached = Math.round((width * done) / count);
  for (let x = 0; x < width; x++) {
    const { rope, shade } = x < reached ? SEEN : AHEAD;
    dab(pen, rope, x, ropeAt(x));
    dab(pen, shade, x, ropeAt(x) + 1);
  }
  const newest = Math.floor(done / share) - 1;
  for (let i = 0; i < Math.ceil(count / share); i++) {
    const x = Math.min(width - 4, Math.round(((i + 0.5) * width * share) / count) - 1);
    const y = ropeAt(x) - (i === newest ? (HOP[step] ?? 0) : 0);
    const isSeen = Math.min(count, (i + 1) * share) <= done;
    if (isSeen) drawFlag(pen, x, y, isLow);
    else dab(pen, AHEAD.peg, x, y - 1);
  }
}

function drawFlag(pen, x, y, isLow) {
  const pole = isLow ? 3 : 6;
  dab(pen, '#f1eee6', x, y - pole, 1, pole);
  dab(pen, SUN, x + 1, y - pole, isLow ? 2 : 3);
  dab(pen, SUN, x + 1, y - pole + 1, isLow ? 1 : 2);
  if (!isLow) dab(pen, '#c98a2b', x + 1, y - pole + 2);
}
