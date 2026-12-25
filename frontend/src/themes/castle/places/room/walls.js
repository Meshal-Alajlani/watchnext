import { inkOf } from '../../../pixel/colors.js';
import { bothHalves, rowsOf } from '../../../pixel/letters.js';
import { isInside } from '../../../pixel/page.js';
import { lightOf, shadesOf } from '../../drawing/light.js';
import { paintWindow } from '../../drawing/window.js';

const PAPER = shadesOf(['#100b16', '#1d121c', '#331b1f']);
const EMBLEM = shadesOf(['#1a1223', '#2c1a28', '#4a2626']);
const WOOD = shadesOf(['#0d0811', '#1d1116', '#3a1f1a']);
const GROOVE = shadesOf(['#08050b', '#0f080c', '#22110f']);
const RAIL = shadesOf(['#2f2540', '#4a2f38', '#8a4f35']);
const SHADOW = inkOf('#08050b');
const BAT = bothHalves(rowsOf('#..... ##..#. ###### .##### ..#.## .....#'), 1);
const EVERY = { x: 26, y: 15 }; // from one bat to the next
const WAINSCOT = 17; // how high the wood reaches
const BOARD = 11;

/** The walls of his room: old wallpaper with bats, wood below it, and the high window. */
export function paintWalls(sheet, plan) {
  const { width, wall, quiet, lamps } = plan;
  const light = lightOf(lamps);
  for (let y = 0; y < wall; y++) {
    for (let x = 0; x < width; x++) sheet.put(x, y, partAt(x, y, plan, isInside(quiet, x, y, 3))[light(x, y)]);
  }
  sheet.box(0, wall - 1, width, 1, SHADOW);
  paintTallWindow(sheet, plan);
}

function partAt(x, y, { wall, moon }, isQuiet) {
  const up = wall - y;
  if (up === WAINSCOT || up === 3) return RAIL;
  if (up < WAINSCOT) return !isQuiet && up > 3 && (x + 400) % BOARD === 0 ? GROOVE : WOOD;
  if (isQuiet || y < 4) return PAPER;
  const row = Math.floor(y / EVERY.y);
  const along = (x - moon.x + (row & 1 ? EVERY.x / 2 : 0) + EVERY.x * 60) % EVERY.x;
  return BAT[(y % EVERY.y) - 4]?.[along] === '#' ? EMBLEM : PAPER;
}

/** Three lights beside each other, and outside the hills under the moon. */
function paintTallWindow(sheet, { window, lights }) {
  const bars = lights.slice(1).map(({ from }) => from);
  const isLead = (x) => bars.includes(x);
  paintWindow(sheet, window, isLead);
  paintHills(sheet, window);
}

function paintHills(sheet, { x: middle, half, bottom }) {
  const [hill, rim] = ['#170a16', '#5a1f2d'].map(inkOf);
  for (let x = middle - half; x <= middle + half; x++) {
    const high = 7 + Math.round(Math.sin(x / 7) * 2.4 + Math.sin(x / 3.1 + 2) * 1.3 + Math.abs(x - middle) / 9);
    for (let y = bottom - high; y < bottom; y++) {
      if (sheet.pixels[y * sheet.width + x] === 0) sheet.put(x, y, y === bottom - high ? rim : hill);
    }
  }
}
