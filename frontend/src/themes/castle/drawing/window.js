import { inkOf } from '../../pixel/colors.js';

const [LEAD, FRAME, LIGHT] = ['#1a0d18', '#1b1424', '#54476e'].map(inkOf);
const PANE = 12; // from one strip of lead to the next
const FRAME_WIDE = 3;

/** @typedef {{x: number, top: number, bottom: number, half: number}} Window  x: its middle. half: how wide it is to each side */

const isDiamond = (x, y) => (x + y + 480) % PANE === 0 || (x - y + 480) % PANE === 0;

/**
 * A pointed window in a dark wall, with leaded panes. The glass stays empty, so the sky behind the room is seen in it.
 * @param {import('../../pixel/PixelSheet.js').PixelSheet} sheet
 * @param {Window} window
 * @param {(x: number, y: number) => boolean} [isLead]  x from the middle of the window, y from the top of the page
 */
export function paintWindow(sheet, { x: middle, top, bottom, half }, isLead = isDiamond) {
  paintFrame(sheet, { x: middle, top: top - FRAME_WIDE - 1, bottom, half: half + FRAME_WIDE });
  for (let y = top; y < bottom; y++) {
    const edge = pointedEdge(y - top, half, bottom - top);
    for (let x = -edge; x <= edge; x++) {
      sheet.put(middle + x, y, isLead(x, y) ? LEAD : 0);
    }
  }
}

function paintFrame(sheet, { x: middle, top, bottom, half }) {
  for (let y = top; y < bottom; y++) {
    const edge = pointedEdge(y - top, half, bottom - top);
    sheet.box(middle - edge, y, edge * 2 + 1, 1, FRAME);
    sheet.put(middle - edge, y, LIGHT);
    sheet.put(middle + edge, y, LIGHT);
  }
  sheet.box(middle - half - 2, bottom, half * 2 + 5, 1, LIGHT);
  sheet.box(middle - half - 2, bottom + 1, half * 2 + 5, 2, FRAME);
}

/** How far a pointed arch reaches to each side, `down` rows below its point: each side is a part of a circle around the other's foot. */
export function pointedEdge(down, half, height) {
  const rises = Math.min(half * 1.5, height * 0.72);
  if (down >= rises) return half;
  const up = (1 - down / rises) * half * Math.sqrt(3);
  return Math.round(Math.sqrt(4 * half * half - up * up) - half);
}
