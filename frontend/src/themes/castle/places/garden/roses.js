import { rowsOf } from '../../../pixel/letters.js';
import { BLOOD } from '../../colors.js';

const COLORS = { R: BLOOD.bright, r: BLOOD.body, d: BLOOD.deep, g: '#3c6647', G: '#1c3327' };
const ROSES = [
  rowsOf('..RR.r. .RrrRrd RrRRrrd RRrrdrd rrdddrd .rrrrd. ..ddd.. gg.G.gg .g.G.g.'),
  rowsOf('..RRR.. .RrrrRr. RrdRRdr. RrRrdrr. rrddrrd. .rrrd.. g.ddd.g .g.G.g.'),
];
const BUD = rowsOf('.r. rRd rrd .d. gGg');

/** The open ones, and the next one as a bud. */
export function paintRoses(sheet, { roses, open }) {
  roses.slice(0, open).forEach(({ x, y }, i) => sheet.stamp(ROSES[i % ROSES.length], x - 3, y - 3, COLORS));
  const next = roses[open];
  if (next) sheet.stamp(BUD, next.x - 1, next.y - 2, COLORS);
}
