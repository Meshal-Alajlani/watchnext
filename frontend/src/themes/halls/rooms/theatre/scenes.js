import { BAT, flyingBats } from '../../../castle/bat.js';
import { SHADOW_MAN } from './shadowMan.js';
import { dab } from '../../../pixel/effect.js';
import { rowsOf, spriteOf } from '../../../pixel/letters.js';

// The Count's journey, cut out of black paper. Every scene gets the screen and draws its figures on it.

const INK = '#1a0b08';
const BACK = '#7d4a22'; // what is far away
const WOLF = rowsOf(`
  ...................#... ..................##... .................###.## ............##########.
  .............########.. ..............######... .............######.... .............#####.....
  ............######..... ...........#######..... ..........########..... .........#########.....
  ........##########..... .......###########..... .......##########...... ......###########......
  .....############...... .....###########....... ....############....... ....#######..###.......
  ###########..###....... ##########...###....... ..#########..####......
`);
const MOON = { paper: '#f6cd84', radius: 8 };
const [TOWERS, ROOF] = [[[0, 6, 15], [6, 12, 9], [17, 7, 22], [24, 10, 12], [34, 5, 17]], 1.5];

/** @typedef {{x: number, y: number, right: number, bottom: number}} Screen */
/** @returns {((pen: CanvasRenderingContext2D, screen: Screen, frame: number) => void)[]} */
export function scenesOfJourney() {
  const bats = flyingBats(INK);
  const wolf = spriteOf(WOLF, { '#': INK });
  const man = [SHADOW_MAN.stands, ...SHADOW_MAN.reaches].map((rows) => spriteOf(rows, { '#': INK }));
  return [
    (pen, screen, frame) => drawHome(pen, screen, bats, frame),
    drawShip,
    (pen, screen, frame) => drawLanding(pen, screen, wolf, frame),
    (pen, screen, frame) => drawArrival(pen, screen, man, frame),
  ];
}

/** 1. His castle on its rock, and the bats around it. */
function drawHome(pen, { x, right, bottom }, bats, frame) {
  const left = Math.round((x + right) / 2 - 16);
  drawHill(pen, { x, right, bottom }, BACK, (at) => 7 + 5 * Math.sin(at / 13));
  drawHill(pen, { x, right, bottom }, INK, (at) => 13 - Math.abs(at - (right - x) / 2) * 0.32);
  for (const [at, wide, high] of TOWERS) {
    const top = bottom - 8 - high;
    dab(pen, INK, left + at, top, wide, high);
    const point = Math.round(wide * ROOF * 0.7);
    for (let i = 0; i < point; i++) {
      const half = Math.round(((wide + 1) / 2) * (i / point));
      dab(pen, INK, left + at + (wide >> 1) - half, top - point + i, half * 2 + 1);
    }
    if (high > 14) dab(pen, '#e8b05c', left + at + (wide >> 1), top + 4, 1, 2);
  }
  for (const [i, up] of [[0, 30], [1, 24], [2, 35]]) {
    const wide = right - x - BAT.width;
    const at = (frame * 2 + i * 37) % (wide * 2);
    pen.drawImage(bats[(frame + i) & 1], x + (at < wide ? at : wide * 2 - at), bottom - up + Math.round(Math.sin(frame / 3 + i) * 2));
  }
}

/** 2. The ship over the sea. Nobody is at its wheel. */
function drawShip(pen, { x, right, bottom }, frame) {
  const middle = Math.round((x + right) / 2);
  const rolls = [0, 1, 1, 0, -1, -1][(frame >> 1) % 6];
  const y = bottom - 9 + (rolls > 0 ? 1 : 0);
  for (let i = 0; i < 6; i++) dab(pen, INK, middle - 19 + i * 1, y - 5 + i, 38 - i * 3 + 2);
  dab(pen, INK, middle + 17, y - 7, 9);
  for (const [at, high] of [[-11, 21], [3, 26]]) {
    const top = y - 5 - high;
    dab(pen, INK, middle + at, top, 1, high);
    for (let row = 2; row < high - 3; row++) {
      const wide = Math.round(Math.sin((row / (high - 3)) * Math.PI * 0.62) * 11);
      dab(pen, row % 6 === 5 ? BACK : INK, middle + at + 1 + (row > high / 2 ? rolls : 0), top + row, wide);
    }
  }
  for (const [ink, high, speed] of [[BACK, 9, 1], [INK, 5, 2]]) {
    drawHill(pen, { x, right, bottom }, ink, (at) => high + 1.6 * Math.sin((at + frame * speed) / 4.2));
  }
}

/** 3. What jumped ashore was a wolf. He greets the moon as it comes up. */
function drawLanding(pen, { x, y, right, bottom }, wolf, frame) {
  const middle = Math.round((x + right) / 2);
  const risen = Math.min(1, (frame % 96) / 14);
  drawMoon(pen, middle + 19, Math.round(bottom - 14 + (y + 14 - (bottom - 14)) * risen));
  drawHill(pen, { x, right, bottom }, BACK, (at) => 8 + 4 * Math.sin(at / 9 + 1));
  drawHill(pen, { x, right, bottom }, INK, (at) => 4 + at * 0.09);
  pen.drawImage(wolf, middle - 20, bottom - 4 - wolf.height);
}

function drawMoon(pen, middle, high) {
  for (let row = -MOON.radius; row <= MOON.radius; row++) {
    const half = Math.round(Math.sqrt((MOON.radius + 0.4) ** 2 - row * row));
    dab(pen, MOON.paper, middle - half, high + row, half * 2 + 1);
  }
}

/** 4. And then somebody stands at the window. */
function drawArrival(pen, { x, y, right, bottom }, man, frame) {
  const middle = Math.round((x + right) / 2);
  const time = frame % 28;
  const picture = man[time < 14 ? 0 : 1 + ((frame >> 1) & 1)];
  const high = Math.min(picture.height, bottom - y - 3);
  pen.drawImage(picture, 0, 0, picture.width, high, middle - 8, bottom - high, picture.width, high);
  for (const column of [x + 3, right - 5]) dab(pen, INK, column, y, 2, bottom - y);
  dab(pen, INK, x, bottom - 3, right - x, 3);
}

function drawHill(pen, { x, right, bottom }, ink, highAt) {
  for (let column = x; column < right; column++) {
    const high = Math.max(0, Math.round(highAt(column - x)));
    if (high) dab(pen, ink, column, bottom - high, 1, high);
  }
}
