import { brushOn } from '../../pixel/brush.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { BEAM, DARK, METAL } from '../colors.js';

const NUMBERS = {
  3: rowsOf(`.########. ########## ###....### .......### .......### .......### ...######. ...######. .......### .......### .......### .......###
    ###....### ########## .########.`),
  2: rowsOf(`.########. ########## ###....### .......### .......### ......#### .....####. ....####.. ...####... ..####.... .####..... ####......
    ###....... ########## ##########`),
  1: rowsOf(`....###... ...####... ..#####... .######... ....###... ....###... ....###... ....###... ....###... ....###... ....###... ....###...
    ....###... .########. .########.`),
};
const QUARTERS = 4;

/** Every picture of the countdown before a film: three numbers, and a hand that goes around each of them. */
export const LEADER = Object.keys(NUMBERS)
  .sort((a, b) => b - a)
  .flatMap((number) => Array.from({ length: QUARTERS }, (_, quarter) => ({ number, quarter })));

/** One of them, as big as the screen. */
export function paintLeader({ number, quarter }, width, height) {
  const sheet = new PixelSheet(width, height);
  const brush = brushOn(sheet);
  const [middleX, middleY] = [width >> 1, height >> 1];
  const radius = middleY - 4;
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const [x, y] = [i - middleX, j - middleY];
      const distance = Math.hypot(x, y);
      const isRing = Math.abs(distance - radius) < 0.6 || Math.abs(distance - radius + 4) < 0.6;
      const isSwept = quarterOf(x, y) <= quarter;
      brush(isRing ? METAL.edge : isSwept ? BEAM.body : BEAM.core, i, j);
    }
  }
  const rows = NUMBERS[number];
  sheet.stamp(rows, middleX - 5, middleY - 7, { '#': DARK });
  return sheet;
}

const quarterOf = (x, y) => (x >= 0 ? (y < 0 ? 0 : 1) : y >= 0 ? 2 : 3);
