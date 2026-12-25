import { dab, placeOf, playEffect } from '../../pixel/effect.js';
import { rowsOf, spriteOf } from '../../pixel/letters.js';
import { DARK, GREEN, LIGHT, PAPER, RED, WOOD } from '../colors.js';
import { LIKE_MARK, MARK_COLORS, NO_MARK } from '../marks.js';

const TOOL = rowsOf(`.....oooooo..... ....oHhbbbbo.... ....oHbbbbdo.... ....ohbbbddo.... .....ohbbdo..... ......ohdo...... ......ohdo......
  .....ohbbdo..... ..ooohbbbbdooo.. .oHhhhbbbbbbbdo. .ohbbbbbbbbbddo. .oooooooooooooo. ..iiiiiiiiiiii..`);
const WOODEN = { o: DARK, H: LIGHT.core, h: WOOD.top, b: WOOD.edge, d: WOOD.body };
const INKS = {
  like: { mark: LIKE_MARK, color: GREEN.body, away: { x: 2, y: 2 } }, // away: from the poster's corner, like the badge of a card
  dislike: { mark: NO_MARK, color: RED.body, away: { x: 2, y: 3 } },
};
const LIFT = [-20, -8, 0, 0, -10, -22]; // of the tool, frame by frame
const HIT = 2;
const FPS = 22;
const BITS = [[-9, -3, -2], [10, -4, 2], [-6, -6, -1], [7, -7, 1], [0, -8, 0]]; // of paper: where they are, and how they fly

/** The rubber stamp comes down on a poster and leaves its mark, or on the button when there is no poster. */
export function stampOn(from, rating, isPoster) {
  const { mark, color, away } = INKS[rating];
  const place = placeOf(from);
  const corner = isPoster ? { x: place.x + away.x, y: place.y + away.y } : null;
  const middle = corner ? { x: corner.x + 13, y: corner.y + 13 } : { x: place.x + (place.width >> 1), y: place.y + (place.height >> 1) };
  const tool = spriteOf(TOOL, { ...WOODEN, i: color });
  const print = spriteOf(mark, MARK_COLORS);

  playEffect((LIFT.length * 1000) / FPS, (pen, frame) => {
    if (corner && frame >= HIT) pen.drawImage(print, corner.x, corner.y);
    pen.drawImage(tool, middle.x - 8, middle.y - 12 + (LIFT[frame] ?? LIFT.at(-1)));
    if (frame >= HIT) drawBits(pen, middle, frame - HIT + 1);
  }, { fps: FPS });
}

function drawBits(pen, { x, y }, time) {
  BITS.forEach(([dx, dy, speed], i) => {
    dab(pen, i % 2 ? PAPER.body : LIGHT.core, x + dx + speed * time * 2, y + dy + time * time - time * 2, i % 2 ? 2 : 1, i % 2 ? 1 : 2);
  });
}
