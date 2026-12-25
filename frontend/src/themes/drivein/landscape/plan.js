import { randomFrom, wavesFrom } from '../../pixel/chance.js';
import { roomAbove } from '../../pixel/page.js';

/**
 * Decides where everything in the scene goes, without drawing anything.
 * @typedef {import('../../pixel/page.js').Page & {
 *   hill: number, horizon: number, peakX: number, peaks: number[][], farPeaks: number[][],
 *   screen: {x: number, y: number, width: number, height: number}|null, sun: {x: number, y: number}
 * }} Plan  peaks are [x, height]
 */

const SCREEN = { width: 56, height: 30 };
const SMALL_SCREEN = { width: 42, height: 21 };
const PEAK_SLOPE = 0.8;

/** @returns {Plan} */
export function planScene(page) {
  const { width, isWide, isSlim, words, board } = page;
  const hill = hillHeight(page);
  const horizon = page.foot - hill;
  const peakX = isWide ? Math.round(width * 0.5) : width - 37;
  const tallest = Math.min(isSlim ? 27 : board ? 84 : 58, horizon - 4);
  const afterWords = (words.at(-1)?.right ?? 0) + 70;
  return {
    ...page,
    hill,
    horizon,
    peakX,
    ...mountains(page, hill, peakX, tallest),
    screen: isSlim || board ? null : placeScreen(page, horizon),
    sun: { x: isWide ? Math.max(peakX + 66, afterWords) : width - 13, y: horizon - (isSlim ? 9 : isWide ? 36 : 38) },
  };
}

function hillHeight({ isSlim, buttons, board, foot, isWide }) {
  if (isSlim) return 7;
  if (board) return 24;
  if (buttons) return foot - buttons.y + 2; // they stand on it
  if (foot <= 110) return 18;
  return isWide ? 38 : 44;
}

/** The highest mountain, lower ones to both sides, and a far range behind them. */
function mountains(page, hill, peakX, tallest) {
  const random = randomFrom(9);
  const fitting = (x, height) => [Math.round(x), Math.min(height, roomAbove(page, x, PEAK_SLOPE) - hill - 3)];
  const peaks = [fitting(peakX, tallest)];
  for (const side of [-1, 1]) {
    let x = peakX + side * (tallest * 0.95 + 8);
    for (let n = 0; x > -30 && x < page.width + 30; n++) {
      peaks.push(fitting(x, tallest * [0.62, 0.45, 0.74, 0.5, 0.66][n % 5]));
      x += side * Math.max(38, tallest * (0.62 + random() * 0.4));
    }
  }
  const farPeaks = [];
  for (let x = -10 + random() * 20; x < page.width + 20; x += Math.max(24, tallest * (0.42 + random() * 0.3))) {
    farPeaks.push(fitting(x, tallest * (0.36 + random() * 0.3)));
  }
  return { peaks, farPeaks };
}

/** The first place where the screen fits without touching the heading. null when there is none. */
function placeScreen({ width, isWide, words }, horizon) {
  const places = [
    isWide && { ...SCREEN, x: Math.round(width * 0.6) },
    { ...SMALL_SCREEN, x: (words.at(-1)?.right ?? 0) + 9 },
    { ...SMALL_SCREEN, x: width - 50 },
  ];
  return (
    places
      .filter(Boolean)
      .map((place) => ({ ...place, y: horizon - place.height - (isWide ? 6 : 2) }))
      .find((place) => {
        const isOnPage = place.x > 4 && place.x + place.width < width - 4;
        return isOnPage && !words.some((area) => touches(area, place));
      }) ?? null
  );
}

const touches = (area, { x, y, width, height }) =>
  x < area.right + 5 && x + width > area.x - 5 && y - 1 < area.bottom && y + height > area.y;

/** Returns a function that gives the upper edge of the hill at x. */
export function hillEdge(plan) {
  const waves = wavesFrom(31);
  const swing = plan.isSlim ? 3 : 6;
  return (x) => {
    const edge = plan.horizon + Math.round((waves(x / 38) - 0.5) * swing + (waves(x / 9 + 50) - 0.5) * 1.6);
    return Math.round(Math.max(edge, plan.foot - Math.max(3, roomAbove(plan, x, 0.4))));
  };
}
