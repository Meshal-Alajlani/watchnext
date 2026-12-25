import { randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { paintPosts, paintScreen } from './bigScreen.js';
import { CAR, paintCar, paintSpeaker } from './cars.js';
import { isInside } from '../../pixel/page.js';
import { hillEdge } from './plan.js';
import { paintPine } from './trees.js';

const TUFTS = [rowsOf('#..#. .#.## .###.'), rowsOf('.#... .##.# ..##.')];

// Where the cars stand, counted from the middle of the screen.
const PARKING = {
  wide: [{ x: -78, kind: 1, paint: 3 }, { x: -46, kind: 0, paint: 1, brakes: true }, { x: -14, kind: 2, paint: 0 }, { x: 20, kind: 1, paint: 2 }, { x: 54, kind: 0, paint: 3 }],
  narrow: [{ x: -78, kind: 0, paint: 1, brakes: true }, { x: -46, kind: 1, paint: 0 }, { x: 14, kind: 2, paint: 3 }, { x: 46, kind: 0, paint: 2 }],
  tiny: [{ x: -58, kind: 0, paint: 1, brakes: true }, { x: -20, kind: 1, paint: 0 }, { x: 22, kind: 2, paint: 3 }],
};

/** @returns {PixelSheet} the hill with its grass and pines, the big screen and the cars. Its foot has the color of the page's ground. */
export function paintHill(plan, palette) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  const edge = hillEdge(plan);
  const random = randomFrom(3);
  paintBackPines(sheet, plan, palette, edge, random);
  paintGrass(sheet, plan, palette, edge, random);
  paintFrontPines(sheet, plan, palette, edge, random);
  if (plan.screen) paintScreen(sheet, plan.screen, plan.horizon + 4, palette);
  if (plan.board) paintPosts(sheet, [plan.board.x + 14, plan.board.right - 19], plan.board.bottom - 2, plan.board.bottom + 16, 5, palette);
  if (!plan.isSlim) parkCars(sheet, plan, palette);
  return sheet;
}

function paintGrass(sheet, { width, foot, hill }, palette, edge, random) {
  const [rim, grass, middle, deep] = palette.hill.map(inkOf);
  const waves = wavesFrom(8);
  for (let x = 0; x < width; x++) {
    const top = edge(x);
    for (let y = top; y < foot; y++) {
      const depth = y - top;
      const left = foot - 1 - y;
      const isDeep = left < 6 + waves(x * 0.12) * 5;
      sheet.put(x, y, depth === 0 ? rim : isDeep ? deep : depth < 3 + waves(x * 0.2) * 3 ? grass : middle);
    }
    if (waves(x * 0.5 + 9) > 0.62) sheet.put(x, top - 1, rim);
    if (hill > 20) paintPaths(sheet, x, top, hill, waves, grass);
  }
  for (let i = 0; i < width / 13; i++) {
    const x = Math.floor(random() * width);
    const y = edge(x) + 5 + Math.floor(random() * (hill - 14));
    sheet.stamp(TUFTS[i & 1], x, y, { '#': palette.hill[1] });
  }
}

/** Two broken lines across the hill. */
function paintPaths(sheet, x, top, hill, waves, ink) {
  for (const part of [0.42, 0.62]) {
    const y = Math.round(top + hill * part + (waves(x / 30) - 0.5) * 3);
    if (waves(x * 0.11 + part * 40) > 0.28) sheet.put(x, y, ink);
  }
}

/** Returns a function that plants pines from one place to another, but never in front of words. */
function planter(sheet, { words }, edge, random) {
  return (from, to, down, height, colors) => {
    for (let x = from; x < to; x += 3 + Math.floor(random() * 5)) {
      const high = Math.round(height * (0.55 + random() * 0.5));
      const y = edge(x) + down;
      if (!isInside(words, x, y - high) && !isInside(words, x, y)) paintPine(sheet, x, y, high, random, colors);
    }
  };
}

/** Small and pale, all along the hill. */
function paintBackPines(sheet, plan, palette, edge, random) {
  const pale = palette.pine.map((color, i) => mix(color, palette.rock[i + 1], 0.45));
  planter(sheet, plan, edge, random)(-2, plan.width + 4, 2, plan.isSlim ? 6 : 9, pale);
}

/** Groups beside the screen and at both sides of the page. */
function paintFrontPines(sheet, plan, palette, edge, random) {
  const { width, isWide, isSlim, peakX } = plan;
  const plant = planter(sheet, plan, edge, random);
  const pine = palette.pine;
  if (isSlim) {
    for (const x of isWide ? [4, 180, 430, width - 44] : [4, width - 44]) plant(x, x + 32, 3, 9, pine);
    return;
  }
  const [from, to] = screenSides(plan);
  if (isWide) {
    plant(from - 46, from - 10, 3, 19, pine);
    plant(to + 9, to + 40, 4, 22, pine);
    plant(-4, 30, 3, 16, pine);
    plant(width - 70, width + 4, 4, 19, pine);
    plant(peakX - 96, peakX - 60, 2, 15, pine);
  } else {
    plant(to + 6, to + 18, 3, 14, pine);
    plant(width - 30, width + 4, 4, 19, pine);
  }
}

/** The left and the right end of the screen. On "Tonight" that's the card itself. */
function screenSides({ screen, board }) {
  if (screen) return [screen.x, screen.x + screen.width];
  return board ? [board.x, board.right] : [0, 0];
}

function parkCars(sheet, plan, palette) {
  const { width, isWide, foot, words } = plan;
  const [from, to] = screenSides(plan);
  const middle = isWide ? Math.round((from + to) / 2) : Math.round(width / 2);
  const cars = isWide ? PARKING.wide : width < 175 ? PARKING.tiny : PARKING.narrow;
  for (const { x: aside, ...car } of cars) {
    const x = middle + aside;
    const y = foot - 14 - (car.kind === 2 ? 1 : 0);
    const isInWords = words.some((area) => x < area.right + 4 && x + CAR.width > area.x - 4 && y < area.bottom && y + CAR.height > area.y);
    if (x <= -8 || isInWords) continue;
    paintSpeaker(sheet, x + 24, y + 3, palette);
    paintCar(sheet, x, y, car, palette);
  }
}
