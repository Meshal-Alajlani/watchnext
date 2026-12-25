import { randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { paintPine } from './trees.js';

// What lies between two rows of the page: mist, and before it the trees of the next piece of ground. So scrolling down is
// a walk down the mountain. Each strip repeats sideways, so everything that leaves it at one side comes in at the other.

const FOREST = { width: 192, height: 30 };
const GROUND_FROM = 25; // the next ground begins about here

// Groups of trees, [from, to, height], with a clearing between them. One list for each strip.
const GROUPS = [
  [[2, 40, 15], [58, 74, 11], [96, 150, 17], [168, 180, 10]],
  [[14, 30, 12], [52, 104, 16], [120, 134, 10], [150, 188, 14]],
  [[0, 24, 11], [44, 60, 16], [84, 128, 13], [146, 176, 17]],
  [[20, 66, 17], [88, 100, 11], [118, 142, 14], [160, 190, 12]],
];

/** The strips as CSS variables: --px-between-1 with the trees, and --px-ground-1 with the color that goes on below them. */
export function forestSigns(palette) {
  const signs = { 'px-ground-0': palette.ground[0] };
  GROUPS.forEach((groups, i) => {
    const ground = palette.ground[Math.min(i + 1, palette.ground.length - 1)];
    signs[`px-ground-${i + 1}`] = ground;
    signs[`px-between-${i + 1}`] = paintForest(groups, ground, palette, i + 40).toUrl();
  });
  return signs;
}

function paintForest(groups, ground, palette, seed) {
  const sheet = new PixelSheet(FOREST.width, FOREST.height);
  const random = randomFrom(seed);
  const [light, middle, deep] = palette.mist;
  paintLayer(sheet, seed + 1, 13, [deep, deep]);
  plantAround(sheet, groups.map(([from, to, height]) => [from + 26, to + 22, height - 5]), 16, random, [mix(deep, middle, 0.6), deep, deep]);
  paintLayer(sheet, seed + 2, 18, [mix(middle, light, 0.35), middle]);
  plantAround(sheet, groups, GROUND_FROM + 1, random, [mix(ground, light, 0.55), mix(ground, middle, 0.3), ground]);
  paintLayer(sheet, seed + 3, GROUND_FROM, [mix(ground, light, 0.5), ground]);
  return sheet;
}

/** A piece of ground from `top` down, with a light edge. */
function paintLayer(sheet, seed, top, colors) {
  const [edge, body] = colors.map(inkOf);
  const waves = loopingWaves(seed);
  for (let x = 0; x < sheet.width; x++) {
    const y = top + waves(x);
    sheet.box(x, y, 1, sheet.height - y, body);
    sheet.put(x, y, edge);
  }
}

function plantAround(sheet, groups, y, random, colors) {
  for (const [from, to, height] of groups) {
    for (let x = from; x < to; x += 4 + Math.floor(random() * 5)) {
      const high = Math.round(height * (0.6 + random() * 0.45));
      const down = Math.round(random() * 2);
      const same = random() * 1000; // the same tree on both sides of the seam
      for (const seam of [-sheet.width, 0, sheet.width]) paintPine(sheet, x + seam, y + down, high, randomFrom(same), colors);
    }
  }
}

/** Goes up and down by a few pixels, and ends where it began. */
function loopingWaves(seed) {
  const waves = wavesFrom(seed);
  const { width } = FOREST;
  const meeting = 40;
  return (x) => {
    const part = Math.max(0, (x - (width - meeting)) / meeting);
    return Math.round((waves(x / 14) * (1 - part) + waves((x - width) / 14 + 128) * part - 0.5) * 6);
  };
}
