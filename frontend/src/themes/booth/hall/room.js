import { brushOn } from '../../pixel/brush.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { DARK, METAL, PANEL } from '../colors.js';
import { paintCurtain, paintPelmet } from './curtain.js';
import { PHONE_CURTAIN } from './plan.js';
import { lensOf, paintProjector, PROJECTOR } from './projector.js';
import { paintBeam, paintFarScreen, paintTitleScreen } from './screen.js';
import { paintSeats } from './seats.js';

/**
 * Everything in the hall that doesn't move, from the back to the front.
 * @param {import('./plan.js').Plan} plan
 */
export function paintRoom(plan) {
  const { width, foot, words, side, ledge, desk, farScreen, titleScreen, projector, target, seats = [], pelmet } = plan;
  const sheet = new PixelSheet(width, foot);
  const brush = brushOn(sheet);
  if (farScreen) paintFarScreen(brush, farScreen);
  if (titleScreen) paintTitleScreen(brush, titleScreen, words, projector && lensOf(projector));
  else if (projector) paintBeam(brush, lensOf(projector), target);
  seats.forEach((row) => paintSeats(brush, row));
  if (titleScreen && !side) paintSideCurtains(brush, width, { y: titleScreen.y, width: PHONE_CURTAIN, height: titleScreen.height + 2, hasHem: false });
  if (side) paintSideCurtains(brush, width, { y: 0, width: side, height: (ledge ?? foot - 1) + 1, hasHem: !ledge });
  if (pelmet) paintPelmet(brush, pelmet);
  if (ledge) paintLedge(brush, width, ledge, desk);
  if (projector) {
    if (projector.y + PROJECTOR.height < (ledge ?? 0)) paintShelf(brush, projector);
    paintProjector(brush, projector);
  }
  return sheet;
}

function paintSideCurtains(brush, width, { hasHem, ...area }) {
  const look = { seed: 21, hasHem, brightness: area.width > 10 ? 0.85 : 1 };
  paintCurtain(brush, { ...area, x: 0 }, look);
  paintCurtain(brush, { ...area, x: width - area.width }, { ...look, lightFrom: 'left' });
}

/** Between us and the hall. Under buttons its front goes on. */
function paintLedge(brush, width, y, desk) {
  brush(DARK, 0, y - 1, width);
  brush(METAL.edge, 0, y, width);
  brush(METAL.body, 0, y + 1, width, 2);
  brush(METAL.shade, 0, y + 3, width);
  if (!desk) return;
  brush(PANEL, 0, y + 4, width, desk - y - 4);
  brush(METAL.body, 0, desk, width);
  brush(METAL.shade, 0, desk + 1, width);
}

/** What carries a projector that hangs at the wall. */
function paintShelf(brush, { x, y }) {
  brush(DARK, x + 2, y + 53, 60, 6);
  brush(METAL.edge, x + 3, y + 54, 58);
  brush(METAL.body, x + 3, y + 55, 58, 2);
  brush(METAL.shade, x + 3, y + 57, 58);
  for (const at of [12, 48]) {
    for (let i = 0; i < 9; i++) brush(METAL.shade, x + at, y + 58 + i, Math.max(1, 5 - Math.floor(i / 2)));
  }
}
