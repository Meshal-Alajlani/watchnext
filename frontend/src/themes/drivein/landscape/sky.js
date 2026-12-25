import { hasDot, randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { isInside } from '../../pixel/page.js';

/** @returns {PixelSheet} the sky with its light, stars, sun and clouds */
export function paintSky(plan, palette) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  paintBands(sheet, plan, palette);
  if (palette.phase === 'night') paintStars(sheet, plan);
  if (plan.isSlim) return sheet;
  if (palette.phase === 'sunset') paintSun(sheet, plan.sun);
  const paintClouds = palette.phase === 'day' || palette.phase === 'dawn' ? paintHeaps : paintBanks;
  paintClouds(sheet, plan, palette);
  return sheet;
}

/** Bands of color around the light on the horizon, mixed with dots. Behind words their edges are plain. */
function paintBands(sheet, plan, palette) {
  const { sun, horizon, quiet, words } = plan;
  const inks = palette.sky.map(inkOf);
  const size = Math.max(1, horizon / 92);
  const reach = palette.reach.map((value) => value * size);
  const dots = 5 * Math.min(1.6, size);
  const wordsEnd = Math.max(0, ...words.map((area) => area.right)) + 6;

  const distance = (x, y) => {
    const up = Math.max(0, horizon - 14 * size - y);
    const aside = 62 * size * (1 - Math.exp((-Math.abs(x - sun.x) * 0.5) / (62 * size)));
    return Math.hypot(up, aside);
  };
  // Away from the light the sky gets darker sooner, so that the words lie in the calm part.
  const towardsWords = (x) => Math.min(1, Math.max(0, (sun.x - x) / Math.max(12, sun.x - wordsEnd)));
  const missing = words.map((area) => reach[palette.calm - 1] + 4 - distance(area.right + 4, area.bottom));
  const lean = Math.max(0, ...missing);

  for (let y = 0; y < sheet.height; y++) {
    for (let x = 0; x < sheet.width; x++) {
      const jitter = isInside(quiet, x, y, 3) ? 0 : dotStep(x, y) * dots;
      const at = distance(x, y) + lean * towardsWords(x) + jitter;
      const band = reach.findIndex((end) => at <= end);
      sheet.put(x, y, band === -1 ? inks.at(-1) : inks[band]);
    }
  }
}

/** Moves a pixel a little into the next band, in a regular pattern of dots. */
function dotStep(x, y) {
  if (hasDot(x, y, 0.2)) return -0.4;
  if (hasDot(x, y, 0.45)) return -0.15;
  return hasDot(x, y, 0.7) ? 0.1 : 0.35;
}

/** Stars gather along a slanted river. */
function paintStars(sheet, { horizon, quiet }) {
  const random = randomFrom(77);
  const [bright, middle, faint] = ['#f4f0ff', '#93a9dc', '#4c5a96'].map(inkOf);
  const lowest = horizon * 0.72;
  const count = (sheet.width * horizon) / 190;
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * sheet.width);
    const inRiver = random() < 0.6;
    const river = horizon * 0.62 - ((x * 0.3) % (horizon * 0.7)) + (random() - 0.5) * 22;
    const y = Math.floor(inRiver ? river : random() * lowest);
    const size = random();
    if (y < 1 || y > lowest || isInside(quiet, x, y)) continue;
    sheet.put(x, y, size > 0.7 ? bright : size > 0.35 ? middle : faint);
    if (size > 0.95) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => sheet.put(x + dx, y + dy, middle));
  }
}

/** A flat disc, cut into slices near the horizon. */
function paintSun(sheet, sun) {
  const [bright, soft] = ['#fff6cf', '#ffe49c'].map(inkOf);
  for (let y = -10; y <= 10; y++) {
    for (let x = -10; x <= 10; x++) {
      const distance = Math.hypot(x, y);
      if (distance >= 9.6) continue;
      const isSlice = y > 2 && y % 3 === 0;
      sheet.put(Math.round(sun.x) + x, sun.y + y, distance < 7.6 && !isSlice ? bright : soft);
    }
  }
}

// Clouds: [x, y, radius] of each round puff.
const HEAP = [[0, 0, 10], [-15, 3, 8], [14, 2, 9], [-27, 6, 5], [27, 5, 6], [-7, -9, 8], [6, -13, 9], [16, -7, 6], [-18, -3, 5], [36, 7, 4], [-36, 8, 3]];
const LOW_HEAP = [[0, 2, 6], [-9, 4, 4], [9, 3, 5], [18, 5, 3], [-16, 5, 3], [4, -2, 4]];

function paintHeaps(sheet, { width, isWide, horizon, peakX, quiet }, palette) {
  const heaps = [
    [isWide ? peakX + 150 : width - 8, 0.56, HEAP, 9],
    ...(isWide ? [[peakX - 66, 0.5, HEAP, 8], [width - 26, 0.62, LOW_HEAP, 7], [250, 0.7, LOW_HEAP, 7]] : []),
  ];
  for (const [x, part, puffs, base] of heaps) {
    const y = Math.round(horizon * part);
    if (puffs.some(([dx, dy, radius]) => isInside(quiet, x + dx, y + dy, radius + 3))) continue;
    paintPuffs(sheet, x, y, puffs, base, palette);
  }
}

/** Round puffs with a flat base, the lower ones in front, lit from the upper right. */
function paintPuffs(sheet, x, y, puffs, base, palette) {
  const inks = palette.cloud.map(inkOf);
  const toneOf = (light) => inks[light > 0.6 ? 0 : light > 0.08 ? 1 : light > -0.5 ? 2 : 3];
  const backToFront = [...puffs].sort((a, b) => a[1] - a[2] * 0.3 - (b[1] - b[2] * 0.3));
  for (const [dx, dy, radius] of backToFront) {
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        if (i * i + j * j > radius * radius + radius * 0.6 || dy + j > base) continue;
        sheet.put(x + dx + i, y + dy + j, toneOf((i * 0.62 - j * 0.78) / radius));
      }
    }
  }
}

/** The small cloud that drifts by. */
export function paintSmallCloud(palette) {
  const sheet = new PixelSheet(44, 14);
  paintPuffs(sheet, 20, 6, LOW_HEAP, 7, palette);
  return sheet;
}

/** Long flat clouds, for the evening and the night. */
function paintBanks(sheet, plan, palette) {
  const { width, isWide, peakX } = plan;
  const banks = isWide
    ? [[peakX + 100, 0.42, 120, 9, 4], [peakX - 70, 0.5, 110, 8, 12], [width - 30, 0.66, 130, 7, 18], [20, 0.36, 80, 6, 25]]
    : [[width - 6, 0.42, 74, 9, 4]];
  banks.forEach((bank) => paintBank(sheet, bank, plan, palette));
}

/** A bank has a bumpy top. A low sun lights it from below. */
function paintBank(sheet, [center, part, length, thickness, seed], { horizon, quiet }, palette) {
  const waves = wavesFrom(seed);
  const inks = palette.cloud.map(inkOf);
  const isLitFromBelow = palette.phase === 'sunset';
  const y = Math.round(horizon * part);
  for (let i = 0; i < length; i++) {
    const x = Math.round(center - length / 2 + i);
    const aside = Math.abs((2 * i) / length - 1);
    const up = Math.round((1 - aside ** 2) * thickness * (0.25 + waves(i * 0.11) * 0.6 + waves(i * 0.31 + 60) * 0.35));
    const down = Math.round((1 - aside ** 4) * (1 + waves(i * 0.06 + 30) * 2));
    for (let j = 0; j <= up + down; j++) {
      if (isInside(quiet, x, y - up + j, 3)) continue;
      const depth = isLitFromBelow ? up + down - j : j;
      const tone = depth < 1 + waves(i * 0.2 + 9) ? 0 : depth < 3 + waves(i * 0.15) * 2 ? 1 : depth < 6 ? 2 : 3;
      sheet.put(x, y - up + j, inks[tone]);
    }
  }
}
