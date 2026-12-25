import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { lightOf } from '../../drawing/light.js';
import { paintWindow } from '../../drawing/window.js';
import { books } from '../../light/walls/books.js';
import { vault } from '../../rooms/vault.js';
import { paintDesk } from './desk.js';
import { paintLadder } from './ladder.js';
import { LibraryLife } from './LibraryLife.js';
import { planLibrary } from './plan.js';
import { paintRoom, paintShelf } from './shelves.js';

/**
 * Inside, among the books. The candles on the desk get brighter while the user is searching.
 * @type {import('../places.js').Place}
 */
export const library = {
  plan: planLibrary,
  paintFar: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    const light = lightOf(plan.lamps);
    paintRoom(sheet, plan);
    plan.shelves.forEach((shelf) => paintShelf(sheet, shelf, light));
    paintWindow(sheet, plan.window);
    paintLadder(sheet, plan.ladder, light);
    return sheet;
  },
  paintNear: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintDesk(sheet, plan, lightOf(plan.lamps));
    return sheet;
  },
  live: (company) => new LibraryLife(company),
  between: vault,
  wall: books,
};
