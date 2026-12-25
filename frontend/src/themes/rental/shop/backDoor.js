import { brushOn } from '../../pixel/brush.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { DARK, FLOORS, LIGHT, PAPER, WALLS, WOOD } from '../colors.js';
import { shade } from '../shade.js';
import { paintLamp, paintLitWall } from './lampLight.js';
import { drawRain } from './rain.js';
import { paintStreet } from './street.js';
import { paintShelf } from './tapes.js';

// The end of every page: the door of the shop, with a sign for whoever leaves.

const HEIGHT = 88; // the same number is in styles/shelves.css
const GROUND = 76;
const DOOR = { width: 46, height: 62 };
const SHELF = { width: 118, height: 58, away: 26 }; // away: from the door
const LAMP_Y = 0;

const COME = rowsOf('.###..##..#...#.#### #....#..#.##.##.#... #....#..#.#.#.#.###. #....#..#.#...#.#... .###..##..#...#.####');
const AGAIN = rowsOf('.##...###..##..#.#..# #..#.#....#..#.#.##.# ####.#.##.####.#.#.## #..#.#..#.#..#.#.#..# #..#..###.#..#.#.#..#');

/** Starts the scene in the footer. Returns how to end it. */
export function openBackDoor(footer) {
  const wall = document.createElement('canvas');
  const draw = (pen, width, height, frame) => {
    if (wall.width !== width) paintBack(width).showOn(wall);
    pen.drawImage(wall, 0, 0);
    drawRain(pen, glassOf(width), frame);
    drawSign(pen, width);
  };
  return openScene({ host: footer, height: () => HEIGHT, fps: 6, draw }).end;
}

const doorOf = (width) => ({ x: (width - DOOR.width) >> 1, y: GROUND - DOOR.height, ...DOOR });
const glassOf = (width) => ({ x: doorOf(width).x + 5, y: doorOf(width).y + 5, width: DOOR.width - 10, height: 40 });

function paintBack(width) {
  const sheet = new PixelSheet(width, HEIGHT);
  const brush = brushOn(sheet);
  const door = doorOf(width);
  const middle = width >> 1;
  const lamp = { x: middle, y: LAMP_Y, reach: GROUND, spread: 0.95 };
  paintLitWall(brush, { x: 0, y: 0, width, height: GROUND }, [lamp], [FLOORS.at(-2), ...WALLS.panels.slice(1)]);
  for (let x = middle % 16; x < width; x += 16) brush('#140c16', x, 0, 1, GROUND);
  for (let x = door.x + DOOR.width + SHELF.away, i = 0; x < width; x += SHELF.width + 14, i++) {
    for (const [left, seed] of [[x, 40], [width - x - SHELF.width, 90]]) {
      const shelf = { x: left, y: GROUND - SHELF.height, width: SHELF.width, height: SHELF.height };
      paintShelf(brush, shelf, seed + i * 17);
      shade(sheet, Math.max(0.4, 0.8 - i * 0.2), shelf); // the lamp is at the door
    }
  }
  paintFloor(brush, width);
  paintDoor(brush, door, glassOf(width));
  paintLamp(sheet, brush, lamp);
  return sheet;
}

/** Boards, and a mat before the door. */
function paintFloor(brush, width) {
  brush(WOOD.deep, 0, GROUND, width);
  brush(WOOD.shade, 0, GROUND + 1, width, 2);
  brush(FLOORS.at(-1), 0, GROUND + 3, width, HEIGHT - GROUND);
  const mat = (width >> 1) - 28;
  brush(WOOD.body, mat, GROUND + 5, 56);
  brush(WOOD.deep, mat - 2, GROUND + 6, 60, 3);
  for (let x = mat; x < mat + 56; x += 4) brush(WOOD.body, x, GROUND + 7, 2);
}

function paintDoor(brush, { x, y, width, height }, glass) {
  brush(DARK, x - 3, y - 3, width + 6, height + 3);
  brush(WOOD.deep, x - 2, y - 2, width + 4, height + 2);
  brush(WOOD.body, x, y, width, height);
  brush(WOOD.top, x, y, width);
  brush(WOOD.edge, x, y, 1, height);
  brush(WOOD.deep, x + width - 1, y, 1, height);
  brush(WOOD.shade, glass.x - 1, glass.y - 1, glass.width + 2, glass.height + 2);
  paintStreet(brush, glass, 8);
  brush(WOOD.shade, x + 6, y + height - 12, width - 12, 8);
  brush(WOOD.grain, x + 7, y + height - 11, width - 13, 7);
  brush(LIGHT.body, x + width - 4, y + 34, 2, 4); // the handle
}

/** It hangs on a string before the glass, so the rain is behind it. */
function drawSign(pen, width) {
  const sign = drawSign.picture ?? (drawSign.picture = paintSign().showOn(document.createElement('canvas')));
  pen.drawImage(sign, (width - sign.width) >> 1, doorOf(width).y + 11);
}

function paintSign() {
  const sheet = new PixelSheet(29, 26);
  const brush = brushOn(sheet);
  for (let i = 0; i < 6; i++) {
    brush(PAPER.shade, 13 - i * 2, i, 2);
    brush(PAPER.shade, 14 + i * 2, i, 2);
  }
  brush(DARK, 0, 6, 29, 19);
  brush(PAPER.body, 1, 7, 27, 17);
  brush(PAPER.light, 1, 7, 27);
  brush(PAPER.shade, 1, 23, 27);
  sheet.stamp(COME, 4, 10, { '#': '#7a3440' });
  sheet.stamp(AGAIN, 4, 17, { '#': '#7a3440' });
  return sheet;
}
