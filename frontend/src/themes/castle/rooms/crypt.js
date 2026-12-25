import { hasDot } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { EYES, FLAME, FLOORS, STONE } from '../colors.js';
import { VAULT } from './vault.js';

// The end of every page: the crypt, where somebody sleeps. His eyes open when the light comes near.

const HEIGHT = 78; // the same number is in styles/rooms.css
const GROUND = 70;
const COFFIN = { width: 96, height: 25 };
const CANDLES = [[-68, 13], [-60, 8], [-76, 6], [62, 10], [70, 15], [78, 7]]; // from the middle, and how high
const NEAR = 60;

const GOOD_NIGHT = [
  '.####..###...###..####.....#...#.###..####.#...#.#####',
  '#.....#...#.#...#.#...#....##..#..#..#.....#...#...#..',
  '#.....#...#.#...#.#...#....#.#.#..#..#.....#####...#..',
  '#..##.#...#.#...#.#...#....#..##..#..#..##.#...#...#..',
  '.####..###...###..####.....#...#.###..####.#...#...#..',
];

/** Starts the scene in the footer. Returns how to end it. */
export function openCrypt(footer, visitor) {
  let isAwake = false;
  const draw = (pen, width, height, frame) => {
    const middle = width >> 1;
    if (pen.canvas.picture?.width !== width) pen.canvas.picture = paintCrypt(width, middle).showOn(document.createElement('canvas'));
    pen.drawImage(pen.canvas.picture, 0, 0);
    CANDLES.forEach(([x, high], i) => drawFlame(pen, middle + x, GROUND - high, (frame + i) % 3));
    if (isAwake) drawEyes(pen, middle);
  };
  const scene = openScene({ host: footer, height: () => HEIGHT, fps: 3, draw });
  const stop = visitor.follow((place) => {
    const { left, top, width } = scene.canvas.getBoundingClientRect();
    const coffin = { x: (left + width / 2) / 2, y: top / 2 + GROUND - COFFIN.height };
    const isNear = place !== null && Math.hypot(place.x - coffin.x, place.y - coffin.y) < NEAR;
    if (isNear === isAwake) return;
    isAwake = isNear;
    scene.paint();
  });
  return () => {
    stop();
    scene.end();
  };
}

function paintCrypt(width, middle) {
  const sheet = new PixelSheet(width, HEIGHT);
  const [room, stone, light, rim, red] = [FLOORS.at(-1), STONE.wall, STONE.brick, STONE.rim, STONE.redRim].map(inkOf);
  sheet.box(0, 0, width, HEIGHT, room);
  paintArches(sheet, middle, { stone, light, red });
  for (const [x, high] of CANDLES) paintGlow(sheet, middle + x, GROUND - high);
  sheet.box(0, GROUND, width, HEIGHT - GROUND, stone);
  sheet.box(0, GROUND, width, 1, rim);
  for (let x = middle % 15; x < width; x += 15) sheet.box(x, GROUND + 1, 1, HEIGHT - GROUND, room);
  for (const [x, high] of CANDLES) paintCandle(sheet, middle + x, GROUND - high, high);
  paintCoffin(sheet, middle - (COFFIN.width >> 1), GROUND - COFFIN.height);
  return sheet;
}

/** Pillars and round arches along the back wall. */
function paintArches(sheet, middle, { stone, light, red }) {
  const wide = VAULT.arch * 2;
  for (let x = 0; x < sheet.width; x++) {
    const across = Math.abs(((((x - middle) % wide) + wide * 1.5) % wide) / wide - 0.5) * 2; // 0 in the middle of an arch
    const isPillar = across > 0.86;
    const depth = isPillar ? GROUND : Math.round(10 + 26 * (1 - Math.sqrt(1 - (across / 0.86) ** 2)));
    sheet.box(x, 0, 1, depth, stone);
    if (!isPillar) sheet.put(x, depth, red);
    else if (across < 0.885) sheet.box(x, depth - 34, 1, 34, light);
  }
  sheet.box(0, 0, sheet.width, 1, inkOf(STONE.rim));
}

function paintGlow(sheet, x, y) {
  const [near, far] = ['#2c1518', '#1b0c10'].map(inkOf);
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      const distance = Math.hypot(dx, dy);
      if (distance < 7 && hasDot(x + dx, y + dy, 1.2 - distance / 9)) sheet.put(x + dx, y + dy, near);
      else if (distance < 16 && hasDot(x + dx, y + dy, 1 - distance / 17) && sheet.pixels[(y + dy) * sheet.width + x + dx] !== near) sheet.put(x + dx, y + dy, far);
    }
  }
}

function paintCandle(sheet, x, y, high) {
  sheet.box(x - 1, y, 3, high, inkOf(FLAME.wax));
  sheet.box(x + 1, y + 1, 1, high - 1, inkOf(FLAME.waxShade));
  sheet.box(x - 2, GROUND - 1, 5, 1, inkOf(FLAME.waxShade));
}

function drawFlame(pen, x, y, shape) {
  dab(pen, FLAME.edge, x - (shape === 1 ? 1 : 0), y - 4, 1, 1);
  dab(pen, FLAME.body, x - 1, y - 3, 3, 2);
  dab(pen, FLAME.core, x, y - 3 + (shape === 2 ? 1 : 0), 1, 2);
  dab(pen, FLAME.edge, x, y - 1);
}

/** Seen from its side, with handles. The lid lies a little askew. */
function paintCoffin(sheet, x, y) {
  const [side, plank, edge, dark, metal, lidTop, lid] = ['#351920', '#2a131a', '#5b2c30', '#050204', '#a07a50', '#7a4640', '#482328'].map(inkOf);
  for (const leg of [12, COFFIN.width - 17]) sheet.box(x + leg, y + COFFIN.height - 2, 5, 2, dark);
  for (let i = 0; i < COFFIN.width; i++) {
    const fromEnd = Math.min(i, COFFIN.width - 1 - i);
    const lift = Math.round((i / COFFIN.width) * 3); // it lies higher at the right
    const curve = Math.max(0, 5 - fromEnd); // the ends of the lid slope down
    if (fromEnd >= 2) sheet.box(x + i, y + 4, 1, 5, dark);
    for (let j = 9; j < COFFIN.height - 2; j++) {
      if (fromEnd < 2 + Math.round((j - 9) * 0.45)) continue; // narrower towards the ground
      sheet.put(x + i, y + j, j === 9 ? edge : j === 16 ? plank : side);
    }
    sheet.box(x + i, y + 2 - lift + curve, 1, 6 - curve, lid);
    sheet.put(x + i, y + 2 - lift + curve, lidTop);
    sheet.put(x + i, y + 5 - lift + Math.min(2, curve), edge);
  }
  sheet.stamp(GOOD_NIGHT, x + ((COFFIN.width - GOOD_NIGHT[0].length) >> 1), y + 13, { '#': '#d8b98c' });
  for (const handle of [9, COFFIN.width - 14]) {
    sheet.box(x + handle, y + 13, 5, 1, metal);
    sheet.box(x + handle, y + 14, 1, 2, metal);
    sheet.box(x + handle + 4, y + 14, 1, 2, metal);
  }
}

function drawEyes(pen, middle) {
  const y = GROUND - COFFIN.height + 6;
  for (const x of [middle - 6, middle + 3]) {
    dab(pen, EYES, x, y, 4, 2);
    dab(pen, '#ffd0b0', x + 1, y, 2);
  }
}
