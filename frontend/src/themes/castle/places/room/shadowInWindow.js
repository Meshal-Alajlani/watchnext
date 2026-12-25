import { dab } from '../../../pixel/effect.js';
import { rowsOf, spriteOf } from '../../../pixel/letters.js';
import { DARK } from '../../colors.js';
import { alongStrip } from '../../rooms/between.js';

// The upper part of Dracula's head, exactly as big as he is, see docs/dracula. The rest of him is below the sill.
const HEAD = rowsOf(`
  .........###.##.........
  ........########........
  .......##########.......
  .......##########.......
  ......############......
  ......############......
  .....##############.....
  .....##############.....
  .....##############.....
  .....##############.....
  ..##.##############.##..
  ...##################...
  ########################
`);
const EYES = { y: 9, outer: [9, 14], inner: [10, 13] }; // each of them is two pixels wide, and brighter inside
const LEANS = 2; // so far he moves to the side the light is on

/**
 * His shadow follows the visitor down the page: it stands in the window next to the light and looks at it. Too near, and
 * the window is empty.
 * @param {{every: number, sill: number}} panes
 * @returns {import('../../rooms/sleepers.js').Sleepers}
 */
export function shadowBehind({ every, sill }) {
  const head = spriteOf(HEAD, { '#': DARK });
  const { width, height } = head;
  return {
    places: (wide) => {
      const places = [];
      for (let x = every / 2 - (alongStrip(0, wide) % every); x < wide + width; x += every) places.push({ x, y: sill - (height >> 1) });
      return places;
    },
    draw: (pen, { x, side, isAwake, isAway }) => {
      if (!isAwake || isAway) return;
      const [left, top] = [x - (width >> 1) + side * LEANS, sill - height];
      pen.drawImage(head, left, top);
      for (const at of EYES.outer) dab(pen, '#d00114', left + at, top + EYES.y);
      for (const at of EYES.inner) dab(pen, '#fc4732', left + at, top + EYES.y);
    },
    leave: () => {},
  };
}
