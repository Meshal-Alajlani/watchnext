import { followSearch } from '../../../castle/places/library/searching.js';
import { Moment } from '../../hall/Moment.js';
import { globePicture, TURN } from './world.js';

const SPEED = [0, 0.25, 1]; // steps a frame, by how much somebody searches
const HOME = 9; // where it stands at first
const PUSH = 26; // steps after a touch
const SPINS = 2400; // milliseconds
const SLOWS = 0.14; // the part of the way that is left, picture by picture

/** The globe turns slowly while the user is in the search field, and faster as they write. A touch gives it a push. */
export function liveWithGlobe({ redraw, repaint }) {
  const pictures = new Map(); // by the step it's turned to
  const spinning = new Moment(SPINS, redraw);
  let turned = HOME;
  let aim = HOME;
  let last = 0;
  let size = 0;

  const pictureOf = (radius, turn) => {
    if (radius !== size) pictures.clear();
    size = radius;
    if (!pictures.has(turn)) pictures.set(turn, globePicture(radius, turn));
    return pictures.get(turn);
  };
  return {
    draw: (pen, { globe: { x, y, radius }, effort }, frame) => {
      if (frame !== last) [turned, aim] = [turned + SPEED[effort], aim + SPEED[effort]];
      last = frame;
      turned += (aim - turned) * SLOWS;
      pen.drawImage(pictureOf(radius, Math.round(turned) % TURN), x - radius, y - radius);
    },
    touchables: ({ globe: { x, y, radius } }) => [{ x: x - radius, y: y - radius, right: x + radius, bottom: y + radius }],
    touch: () => {
      aim += PUSH;
      spinning.start();
    },
    ends: [followSearch(repaint), () => spinning.end()],
  };
}
