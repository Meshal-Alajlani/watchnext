import { shadesOf } from '../../drawing/light.js';
import { paintBoard, paintPost, shade } from '../../drawing/wood.js';
import { paintBottle } from './bottle.js';
import { POST, SHELF } from './plan.js';

const BACK = shadesOf(['#09060b', '#140d11', '#21150f']);

/** The racks with the bottles in them. */
export function paintRack(sheet, { racks, bottles }, light) {
  for (const { x, right, top, bottom } of racks) {
    const width = right - x;
    shade(sheet, { x, y: top, width, height: bottom - top }, BACK, light);
    for (let y = bottom - 2; y >= top; y -= SHELF) paintBoard(sheet, { x, y, width, height: 2 }, light);
    paintBoard(sheet, { x: x - 1, y: top - 2, width: width + 2, height: 2 }, light);
    for (const post of [x, right - POST]) paintPost(sheet, { x: post, y: top - 2, width: POST, height: bottom - top + 2 }, light);
  }
  bottles.forEach((bottle) => paintBottle(sheet, bottle, light));
}
