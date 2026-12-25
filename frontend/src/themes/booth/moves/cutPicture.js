import { wantsCalm } from '../../pixel/calm.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { smallPosterOf } from '../../pixel/smallPoster.js';
import { BEAM, DARK, METAL } from '../colors.js';

const FLIGHT = 280; // milliseconds
const FPS = 22;
const BIG = { width: 24, height: 28 };
const SMALL = { width: 14, height: 16 };
const EDGE = 4; // where the holes are

/** Watchlist: one picture of the film is cut out and runs to the Watchlist tab, which lights up. */
export function cutPicture(from, tab, poster) {
  const [start, end] = [middleOf(placeOf(from)), middleOf(placeOf(tab.getBoundingClientRect()))];
  const pictures = new Map([BIG, SMALL].map((size) => [size, poster ? smallPosterOf(poster, insideOf(size)) : null]));
  playEffect(FLIGHT, (pen, frame) => {
    const part = Math.min(1, frame / 5);
    const size = part < 0.8 ? BIG : SMALL;
    // To the side first and then down, like a film that is led around a corner.
    const x = start.x + (end.x - start.x) * Math.min(1, part * 1.5);
    const y = start.y + (end.y - start.y) * Math.max(0, (part - 0.25) / 0.75);
    drawPicture(pen, { x: Math.round(x - size.width / 2), y: Math.round(y - size.height / 2), ...size }, pictures.get(size));
  }, { fps: FPS });
  setTimeout(() => briefly(tab, 'bo-arrived', 280), wantsCalm() ? 0 : FLIGHT - 20);
}

const middleOf = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 });
const insideOf = ({ width, height }) => ({ width: width - 2 * EDGE, height: height - 4 });

function drawPicture(pen, { x, y, width, height }, poster) {
  dab(pen, DARK, x - 1, y - 1, width + 2, height + 2);
  dab(pen, METAL.body, x, y, width, height);
  for (let hole = 2; hole < height - 2; hole += 4) {
    dab(pen, BEAM.core, x + 1, y + hole, 2, 2);
    dab(pen, BEAM.core, x + width - 3, y + hole, 2, 2);
  }
  const inside = insideOf({ width, height });
  dab(pen, BEAM.body, x + EDGE, y + 2, inside.width, inside.height);
  if (poster) pen.drawImage(poster, x + EDGE, y + 2);
}
