import { randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { SUN } from '../palettes.js';
import { drawGlow, paintScreen } from './bigScreen.js';
import { paintCar, paintSpeaker } from './cars.js';
import { paintPine } from './trees.js';

// The end of every page: the bottom of the hill, with the last screen and the cars before it.

const HEIGHT = 86; // the same number is in the styles of the footer
const SCREEN = { width: 60, height: 34, y: 12 };
const GRASS_FROM = 56;
const CARS = [
  { kind: 1, paint: 2 },
  { kind: 0, paint: 3 },
  { kind: 2, paint: 0 },
  { kind: 0, paint: 1, brakes: true },
  { kind: 1, paint: 0 },
  { kind: 2, paint: 3 },
  { kind: 0, paint: 2 },
];
const CAR_ROOM = 34;

const THE_END = [
  '#####.#...#.#####....#####.#...#.####.',
  '..#...#...#.#........#.....##..#.#...#',
  '..#...#...#.#........#.....##..#.#...#',
  '..#...#####.####.....####..#.#.#.#...#',
  '..#...#...#.#........#.....#..##.#...#',
  '..#...#...#.#........#.....#..##.#...#',
  '..#...#...#.#####....#####.#...#.####.',
];
const FLOURISH = rowsOf('..#..............#.. ##.##############.## ..#..............#..');

/** Starts the scene in the footer. Returns how to end it. */
export function openEndOfPage(footer, palette) {
  const scene = openScene({
    host: footer,
    height: () => HEIGHT,
    draw: (pen, width) => {
      const screen = { ...SCREEN, x: Math.round((width - SCREEN.width) / 2) };
      const picture = paintEnd(width, screen, palette).showOn(document.createElement('canvas'));
      pen.drawImage(picture, 0, 0);
      if (palette.isLit) drawGlow(pen, screen, GRASS_FROM + 4, SUN);
    },
  });
  return scene.end;
}

function paintEnd(width, screen, palette) {
  const sheet = new PixelSheet(width, HEIGHT);
  const random = randomFrom(15);
  const ground = palette.ground.at(-1);
  const [light, middle, deep] = palette.mist;
  paintGround(sheet, 71, 30, [deep, deep]);
  plant(sheet, 0, width, 34, 13, random, [mix(deep, middle, 0.6), deep, deep]);
  paintGround(sheet, 72, 40, [mix(middle, light, 0.35), middle]);
  plantBesideScreen(sheet, screen, random, [mix(ground, light, 0.55), mix(ground, middle, 0.3), ground]);
  paintGround(sheet, 73, GRASS_FROM, [mix(ground, light, 0.6), ground]);
  paintScreen(sheet, screen, GRASS_FROM + 4, palette);
  writeTheEnd(sheet, screen, palette);
  park(sheet, screen.x + screen.width / 2, palette);
  return sheet;
}

function paintGround(sheet, seed, top, colors) {
  const [edge, body] = colors.map(inkOf);
  const waves = wavesFrom(seed);
  for (let x = 0; x < sheet.width; x++) {
    const y = top + Math.round((waves(x / 17) - 0.5) * 7);
    sheet.box(x, y, 1, sheet.height - y, body);
    sheet.put(x, y, edge);
  }
}

function plant(sheet, from, to, y, height, random, colors) {
  for (let x = from; x < to; x += 4 + Math.floor(random() * 6)) {
    paintPine(sheet, x, y + Math.round(random() * 3), Math.round(height * (0.6 + random() * 0.5)), random, colors);
  }
}

/** The trees are higher towards the sides of the page, so they frame the screen. */
function plantBesideScreen(sheet, screen, random, colors) {
  const right = screen.x + screen.width;
  plant(sheet, screen.x - 60, screen.x - 12, GRASS_FROM + 2, 16, random, colors);
  plant(sheet, right + 14, right + 62, GRASS_FROM + 2, 16, random, colors);
  plant(sheet, -4, screen.x - 70, GRASS_FROM + 3, 26, random, colors);
  plant(sheet, right + 72, sheet.width + 4, GRASS_FROM + 3, 26, random, colors);
}

function writeTheEnd(sheet, { x, y, width, height }, palette) {
  const [, cream, tan, frame] = palette.screen;
  sheet.box(x + 2, y + 2, width - 4, height - 4, inkOf(cream));
  const left = x + Math.round((width - THE_END[0].length) / 2);
  sheet.stamp(THE_END, left, y + 9, { '#': frame });
  sheet.stamp(FLOURISH, x + Math.round((width - FLOURISH[0].length) / 2), y + 22, { '#': tan });
}

/** As many cars as fit, in one row, seen from behind. */
function park(sheet, middle, palette) {
  const count = Math.min(CARS.length, Math.floor((sheet.width - 8) / CAR_ROOM));
  const start = Math.round(middle - (count * CAR_ROOM) / 2 + 5);
  for (let i = 0; i < count; i++) {
    const x = start + i * CAR_ROOM;
    const y = HEIGHT - 17 + (i % 2);
    if (i < count - 1) paintSpeaker(sheet, x + 27, y + 2, palette);
    paintCar(sheet, x, y, CARS[(i + (CARS.length - count)) % CARS.length], palette);
  }
}
