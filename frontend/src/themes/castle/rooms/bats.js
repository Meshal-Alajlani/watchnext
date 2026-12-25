import { HANGING_BAT, hangingBats } from '../bat.js';
import { flyOff } from '../moves/bats.js';
import { alongStrip } from './between.js';

const SPARSE = 0.45; // so many of the arches have one
const MIDDLE = { x: HANGING_BAT.width >> 1, y: 5 };
const sprites = hangingBats();

/**
 * Bats, asleep in the middle of some arches.
 * @param {{arch: number, ceiling: number}} vault
 * @returns {import('./sleepers.js').Sleepers}
 */
export const batsBelow = ({ arch, ceiling }) => ({
  places: (width, random) => {
    const bats = [];
    for (let x = arch / 2 - (alongStrip(0, width) % arch); x < width; x += arch) {
      if (random() <= SPARSE && x >= 8) bats.push({ x, y: ceiling - 2 + MIDDLE.y });
    }
    return bats;
  },
  draw: (pen, { x, y, isAwake, isAway }) => !isAway && pen.drawImage(isAwake ? sprites.awake : sprites.asleep, x - MIDDLE.x, y - MIDDLE.y),
  leave: ({ x, y }) => flyOff({ x: x - MIDDLE.x, y: y - MIDDLE.y }),
});
