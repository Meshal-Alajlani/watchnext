import { brushOn } from '../../pixel/brush.js';
import { randomFrom } from '../../pixel/chance.js';
import { dab } from '../../pixel/effect.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { BEAM, DARK, METAL } from '../colors.js';
import { paintFarScreen } from './screen.js';
import { paintSeats } from './seats.js';

// The end of every page: the last picture of a film, seen from the last row.

const HEIGHT = 88; // the same number is in styles/strips.css
const SCREEN = { y: 9, width: 92, height: 44 };

const THE = rowsOf('#######.###.###.###### #..#..#..#...#...#...# ...#.....#...#...#.#.. ...#.....#####...###.. ...#.....#...#...#.#.. ...#.....#...#...#...# ..###...###.###.######');
const END = rowsOf('######.##..###.#####. .#...#..##..#...#...# .#.#....#.#.#...#...# .###....#.#.#...#...# .#.#....#..##...#...# .#...#..#...#...#...# ######.###..#..#####.');

/** Starts the scene in the footer. Returns how to end it. */
export function showTheEnd(footer) {
  const hall = document.createElement('canvas');
  const draw = (pen, width, height, frame) => {
    if (hall.width !== width) paintHall(width).showOn(hall);
    pen.drawImage(hall, 0, 0);
    drawScratches(pen, screenIn(width), frame);
  };
  return openScene({ host: footer, height: () => HEIGHT, fps: 5, draw }).end;
}

const screenIn = (width) => ({ ...SCREEN, x: (width - SCREEN.width) >> 1 });

function paintHall(width) {
  const sheet = new PixelSheet(width, HEIGHT);
  const brush = brushOn(sheet);
  const screen = screenIn(width);
  const middle = width >> 1;
  paintFarScreen(brush, screen);
  sheet.stamp(THE, middle - 11, screen.y + 12, { '#': DARK });
  sheet.stamp(END, middle - 11, screen.y + 23, { '#': DARK });
  paintSeats(brush, { x: 4, right: width - 4, y: 64, width: 7, height: 6, color: DARK, light: { x: middle, reach: 80 } });
  paintSeats(brush, { x: 0, right: width, y: 70, width: 11, height: 9, light: { x: middle, reach: 110 } });
  paintSeats(brush, { x: -8, right: width + 8, y: 78, width: 17, height: 12, light: { x: middle, reach: 120 } });
  brush(METAL.shade, 0, HEIGHT - 1, width);
  return sheet;
}

/** An old copy: a hair and a few specks, somewhere else in every picture. */
function drawScratches(pen, { x, y, width, height }, frame) {
  const random = randomFrom(frame * 7 + 1);
  random(); // the first one is always about the same
  for (let i = 0; i < 3; i++) dab(pen, BEAM.shade, x + 4 + Math.floor(random() * (width - 8)), y + 3 + Math.floor(random() * (height - 6)));
  if (frame % 4 === 0) dab(pen, BEAM.body, x + 8 + Math.floor(random() * (width - 16)), y, 1, height);
}
