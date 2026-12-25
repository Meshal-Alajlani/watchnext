import { inkOf } from '../../../pixel/colors.js';
import { GILT, GILT_SHADE, GROOVE, PANEL } from '../../colors.js';

const [FACE, FACE_SHADE, STILL, STILL_SHADE, MARK] = ['#dcb67c', '#b98d55', '#4a3524', '#38271a', '#4b2a16'].map(inkOf);
export const GLASS = 9; // half of the window its pendulum swings behind

/** A clock: its golden rim, and twelve marks. Its hands move, so they are drawn by who lives here. */
export function paintFace(sheet, { x: middle, y: center, radius, part, bottom }, light) {
  const isStill = part === null && !bottom;
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const far = Math.hypot(x, y);
      if (far > radius + 0.4) continue;
      const shade = light(middle + x, center + y);
      const isRim = far > radius - (radius > 12 ? 3 : 2);
      const isShaded = x + y > radius * 0.7;
      const face = isStill ? (isShaded ? STILL_SHADE : STILL) : isShaded ? FACE_SHADE : FACE;
      sheet.put(middle + x, center + y, isRim ? (far > radius - 1 ? GILT_SHADE : GILT)[shade] : face);
    }
  }
  for (let hour = 0; hour < 12; hour++) {
    const isLong = hour % 3 === 0 && radius > 12;
    const [x, y] = pointAt(hour / 12, radius - (radius > 12 ? 5 : 4));
    sheet.box(middle + x, center + y, isLong ? 2 : 1, isLong ? 2 : 1, MARK);
  }
}

/** turn: 0 is up, 0.25 to the right. */
export function pointAt(turn, length) {
  return [Math.round(Math.sin(turn * 2 * Math.PI) * length), Math.round(-Math.cos(turn * 2 * Math.PI) * length)];
}

/** The wooden case of the great clock, with a window for its pendulum. */
export function paintBody(sheet, { x, y, radius, bottom }, light) {
  const half = GLASS + 4;
  const top = y + Math.round(radius * 0.7);
  for (let row = y - radius - 3; row < bottom; row++) {
    const wide = row < top ? radius * 0.78 : half;
    for (let across = -Math.round(wide); across <= wide; across++) {
      const isEdge = Math.abs(across) > wide - 1;
      sheet.put(x + across, row, (isEdge ? GILT_SHADE : PANEL)[light(x + across, row)]);
    }
  }
  sheet.box(x - GLASS, top, GLASS * 2 + 1, bottom - top - 3, GROOVE[0]);
  sheet.box(x - half - 2, bottom - 2, half * 2 + 5, 2, GILT_SHADE[light(x, bottom)]);
}
