import { hasDot } from '../../../pixel/chance.js';
import { dab } from '../../../pixel/effect.js';
import { MOON } from '../../colors.js';
import { isLit, moonPhase } from '../../scene/moonPhase.js';

const WATER = ['#0d0813', '#180e1d'];
const RIPPLES = [0, 1, 1, 0, -1, -1, 0, 1]; // how far a row of the reflection is off, one after the other

/** The water with tonight's moon in it, upside down and never quite still. */
export function drawPond(pen, { pond, moon }, frame) {
  const { x: middleX, y: middleY, halfWidth, halfHeight } = pond;
  const phase = moonPhase();
  const reach = Math.min(moon.radius * 0.72, halfWidth - 6);
  const at = Math.max(middleX - halfWidth + reach + 5, Math.min(middleX + halfWidth - reach - 5, moon.x));
  const time = frame >> 1;
  for (let y = -halfHeight; y <= halfHeight; y++) {
    const half = Math.floor(halfWidth * Math.sqrt(1 - (y / (halfHeight + 0.4)) ** 2));
    dab(pen, WATER[0], middleX - half, middleY + y, half * 2 + 1);
    if ((y + 9) % 3 === 0) dab(pen, WATER[1], middleX - half + 4 + ((time + y * 5) & 7), middleY + y, half);
    drawMoonRow(pen, { x: at + RIPPLES[(time + y + 16) % RIPPLES.length], y: middleY + y }, -y / (halfHeight - 0.5), reach, phase);
  }
}

/** up: which row of the moon, from -1 at its top to 1 */
function drawMoonRow(pen, { x: middleX, y }, up, reach, phase) {
  if (Math.abs(up) > 1) return;
  const half = Math.sqrt(1 - up * up) * reach;
  for (let x = Math.ceil(-half); x <= half; x++) {
    if (!isLit(phase, x, half)) continue;
    const isEdge = Math.abs(x) > half - 2;
    if (!isEdge || hasDot(middleX + x, y, 0.6)) dab(pen, isEdge ? MOON.edge : hasDot(x, y, 0.3) ? MOON.spots : MOON.body, middleX + x, y);
  }
}
