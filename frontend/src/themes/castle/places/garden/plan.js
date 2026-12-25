import { randomFrom, wavesFrom } from '../../../pixel/chance.js';
import { FAR_CASTLE } from '../../drawing/farCastle.js';
import { moonOver } from '../../scene/moon.js';
import { besideWords, groundBelow } from '../ground.js';

/**
 * @typedef {import('../places.js').Plan & {
 *   castle: {x: number, y: number}, tree: {x: number, y: number}, pond: {x: number, y: number, halfWidth: number, halfHeight: number},
 *   hedgeFrom: number, hedgeAt: (x: number) => number, roses: {x: number, y: number}[], open: number
 * }} GardenPlan  hedgeAt: how high the hedge is at x. roses: where they grow, in the order they open. open: how many have
 */

const ROSE_EVERY = 11;

/** @returns {GardenPlan} */
export function planGarden(page, { tally }) {
  const { width, isWide } = page;
  const wall = groundBelow(page, 10);
  const moon = moonOver(page, wall);
  const hedgeFrom = besideWords(page) + 14;
  const castle = { x: Math.max(hedgeFrom - 4, moon.x - moon.radius - FAR_CASTLE.width + (isWide ? -10 : 12)), y: wall - 10 };
  const tree = { x: isWide ? moon.x + 40 : width - 10, y: wall };
  const pond = { x: moon.x - (isWide ? 0 : 14), y: wall + 1, halfWidth: isWide ? 48 : 27, halfHeight: 5 };
  const open = tally.numbers?.sectionLikes?.anime ?? 0;
  const hedgeAt = hedgeOver({ hedgeFrom, width, pond });
  return { ...page, wall, moon, castle, tree, pond, hedgeFrom, hedgeAt, roses: rosesOn({ hedgeFrom, width, wall, pond, hedgeAt }), open };
}

/** Round bushes, one into the other, and low behind the pond. */
function hedgeOver({ hedgeFrom, width, pond }) {
  const waves = [wavesFrom(31), wavesFrom(32)];
  return (x) => {
    if (x < hedgeFrom || x > width + 4) return 0;
    const begins = Math.min(1, (x - hedgeFrom) / 9) ** 0.5;
    const fromPond = Math.abs(x - pond.x);
    const size = fromPond < pond.halfWidth - 6 ? 0.75 : Math.max(0.5, 1.15 - fromPond / 700); // the garden gets lost in the dark
    return Math.round((8 + waves[0](x / 17) * 11 + waves[1](x / 5) * 2) * begins * size);
  };
}

/** The first ones open near the pond. */
function rosesOn({ hedgeFrom, width, wall, pond, hedgeAt }) {
  const random = randomFrom(8);
  const roses = [];
  for (let x = hedgeFrom + 7; x < width - 5; x += ROSE_EVERY) {
    const high = hedgeAt(x);
    const far = Math.abs(x - pond.x) / 70;
    roses.push({ x: x + Math.round(random() * 4 - 2), y: wall - high + 4 + Math.round(random() * 2), at: far + random() });
    if (high > 15) roses.push({ x: x + 5, y: wall - 5, at: far + 1 + random() });
  }
  return roses.sort((a, b) => a.at - b.at).map(({ x, y }) => ({ x, y }));
}
