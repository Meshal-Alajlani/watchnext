import { brushOn } from '../../pixel/brush.js';
import { hasDot } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { DARK, TEAL, WALLS, WOOD } from '../colors.js';
import { shade } from '../shade.js';
import { paintCounter, paintFoot } from './counter.js';
import { paintLamp, paintLitWall } from './lampLight.js';
import { BEAM } from './plan.js';
import { paintWindow } from './shopWindow.js';
import { paintShelf, paintTapes } from './tapes.js';
import { paintThing, SCREEN, THINGS } from './things.js';

const FOOT = 4; // the last rows belong to the floor
const AT_NIGHT = 0.42; // how much light is left when the lamps are off
const IN_THE_CORNER = 0.7;
const GLOW = 27; // how far the set shines then

/** Everything in the shop that stands still. areLampsOn: or only the set shines */
export function paintRoom(plan, areLampsOn) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  const brush = brushOn(sheet);
  const { width, counter, foot, board, window, shelves, tapes, things, lamps } = plan;
  paintWalls(brush, plan, areLampsOn ? lamps : []);
  if (window) paintWindow(sheet, brush, window);
  shelves.forEach((shelf, i) => paintShelf(brush, shelf, 12 + i * 31));
  if (board) shelves.forEach((shelf) => shade(sheet, IN_THE_CORNER, shelf)); // the card is what counts there
  if (tapes) paintTapes(brush, { ...tapes, floor: counter, high: 11 }, 21);
  paintCounter(brush, { y: counter, width, height: foot - FOOT - counter });
  paintFoot(brush, { y: foot - FOOT, width });
  things.forEach((thing) => paintThing(sheet, thing, counter));
  if (!areLampsOn) shade(sheet, AT_NIGHT);
  if (!areLampsOn) things.filter(({ kind }) => kind === 'set').forEach((set) => shineFromSet(sheet, set, counter));
  lamps.forEach((lamp) => paintLamp(sheet, brush, lamp, { from: BEAM, isOn: areLampsOn }));
  return sheet;
}

/** Above the beam there is nothing, because the links are there. */
function paintWalls(brush, { width, counter, isSlim, panelsFrom, rail }, lamps) {
  brush(WALLS.plaster[0], 0, 0, width, counter);
  if (isSlim) return;
  if (panelsFrom === null) paintLitWall(brush, { x: 0, y: BEAM, width, height: (rail ?? counter) - BEAM }, lamps, WALLS.plaster);
  else paintPanels(brush, { x: panelsFrom, y: BEAM, width: width - panelsFrom, height: counter - BEAM }, lamps);
  if (rail !== null) paintRail(brush, rail, width);
  if (panelsFrom) paintPost(brush, panelsFrom, counter);
  paintRail(brush, BEAM, width);
}

function paintPanels(brush, area, lamps) {
  paintLitWall(brush, area, lamps, WALLS.panels);
  for (let x = area.x + 14; x < area.x + area.width; x += 16) brush('#140c16', x, area.y, 1, area.height);
  const skirting = area.y + area.height - 6;
  brush(WOOD.deep, area.x, skirting, area.width);
  brush(WOOD.shade, area.x, skirting + 1, area.width, 5);
}

function paintRail(brush, y, width) {
  brush(WOOD.body, 0, y, width);
  brush(WOOD.deep, 0, y + 1, width);
  brush(DARK, 0, y + 2, width);
}

/** Between the plain wall and the one with panels. */
function paintPost(brush, x, bottom) {
  const colors = [WOOD.body, WOOD.deep, WOOD.deep, WOOD.deep, WOOD.shade, DARK];
  colors.forEach((color, i) => brush(color, x + i, BEAM, 1, bottom - BEAM));
}

/** Teal light from the screen of the set, on whatever is around it. */
function shineFromSet(sheet, set, counter) {
  const top = counter - THINGS.set.height;
  const middle = { x: set.x + SCREEN.x + SCREEN.width / 2, y: top + SCREEN.y + SCREEN.height / 2 };
  const [near, far] = [mix(WALLS.panels[0], TEAL.shade, 0.55), mix(WALLS.panels[0], TEAL.deep, 0.5)].map(inkOf);
  for (let y = Math.max(0, Math.round(middle.y - GLOW)); y < counter; y++) {
    for (let x = Math.round(middle.x - GLOW * 1.3); x < middle.x + GLOW * 1.3; x++) {
      const distance = Math.hypot((x - middle.x) / 1.3, y - middle.y) / GLOW;
      if (sheet.pixels[y * sheet.width + x] === 0) continue; // the glass of the window
      if (distance < 0.62 && hasDot(x, y, 1.6 - distance * 2)) sheet.put(x, y, near);
      else if (distance < 1 && hasDot(x, y, 1.3 - distance)) sheet.put(x, y, far);
    }
  }
  paintThing(sheet, set, counter);
}
