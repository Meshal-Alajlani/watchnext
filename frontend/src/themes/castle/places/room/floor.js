import { hasDot } from '../../../pixel/chance.js';
import { shadesOf } from '../../drawing/light.js';
import { bothHalves, rowsOf } from '../../../pixel/letters.js';
import { FLOORS } from '../../colors.js';

// Every color twice: in the dark, and where the moon falls on it.
const TILES = [shadesOf(['#0d0912', '#3a1826']), shadesOf(['#1a1324', '#54202f'])];
const CARPET = shadesOf(['#3f0c17', '#a02a33']);
const WOVEN = shadesOf(['#260810', '#5e1420']);
const EDGE = shadesOf(['#6b3a2c', '#d98a5a']);
const ROOM = shadesOf(FLOORS)[0];
const BAT = bothHalves(rowsOf('#......... ##.....#.. ####...##. ########## .######### ..###.#### ...#...### ........##'), 1);
const HORIZON = 26; // so high above the edge of the floor all its lines would meet
const TILE = 15; // half as wide where the floor begins
const FADE = 9;
const HIS_SHADOW = { left: -20, right: 15 }; // on the carpet before him, with his cape at the left

/**
 * The floor with his carpet, and on it the light that comes through the window.
 * @param {import('../../../pixel/PixelSheet.js').PixelSheet} sheet  its first row is where the floor begins
 * @param {import('./plan.js').RoomPlan} plan
 * @param {number} opening  how far the curtains are open, 0 to 1
 */
export function paintFloor(sheet, { window, wall, dracula, lights, isWide }, opening) {
  const wide = { carpet: window.half * (isWide ? 0.86 : 0.9), light: window.half * opening };
  const isDark = (across, y) => dracula && y > dracula.y - wall - 3 && across > HIS_SHADOW.left && across < HIS_SHADOW.right;
  for (let y = 0; y < sheet.height; y++) {
    const near = (y + HORIZON) / HORIZON; // how much bigger everything is here
    const isLost = (x) => hasDot(x, y, 1 - (sheet.height - y) / FADE);
    for (let x = 0; x < sheet.width; x++) {
      const across = (x - window.x) / near; // as if it lay at the edge of the floor
      const isLit = y > 0 && isUnderLight(across, wide.light, lights) && !isDark(across, y) && !hasDot(x, y, (y / sheet.height - 0.55) * 1.3);
      sheet.put(x, y, isLost(x) ? ROOM : inksAt(x - window.x, y, across, near, wide.carpet)[isLit ? 1 : 0]);
    }
  }
}

/** Each part of the window throws its own light. */
const isUnderLight = (across, half, lights) =>
  Math.abs(across) < half && lights.some(({ from, to }) => across > from * 0.92 + 1 && across < to * 0.92 - 1);

function inksAt(x, y, across, near, carpet) {
  const fromEdge = carpet - Math.abs(across);
  if (fromEdge >= 0) {
    if (fromEdge < 1 / near || (fromEdge > 3 && fromEdge < 3 + 1 / near)) return EDGE;
    return isWoven(x, y, across, near) ? WOVEN : CARPET;
  }
  const deep = Math.floor(Math.log(near) * 7.5);
  return TILES[(Math.floor(across / TILE + 100) + deep) & 1];
}

/** A row of bats at both sides of him. */
function isWoven(x, y, across, near) {
  const row = Math.floor((y - 5) / near / 0.9);
  const along = Math.round(Math.abs(across) - 11);
  return BAT[row]?.[along] === '#';
}
