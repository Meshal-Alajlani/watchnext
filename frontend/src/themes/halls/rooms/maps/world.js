import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { rowsOf } from '../../../pixel/letters.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';

// The world as an old map shows it: from the north down, and once around.
const LANDS = rowsOf(`
  ................................................ ...####..#####..................####............ .########.####......##..#####################...
  .########..##......###.####################..... ..#######.#......#.####.##################...... ...######.........#########################.....
  ....#####.........###.##.###############..#..... ....####..........##....##############.##....... .....###.........########.############..........
  ......##........##########.####.######.......... .......###......###########.##..###.##.......... ........###......###########.....#..##..........
  .........#####....#########.........##.#........ .........#######.....#####..........##.##....... .........########....#####............#.###.....
  ..........######.....####.................#..... ..........#####......####.#............####...... ..........####.......###..#...........######.....
  ..........###........##..............########... ..........###........................#######.... ..........##..............................##.... ..........#...................................#.
  ..........#..................................... ................................................
`);
const [SEA, SEA_LIGHT, LAND, LAND_LIGHT, NET, DARK] = ['#2a1a14', '#3f2a1e', '#7d5a30', '#b98a4a', '#33211a', '#150c09'].map(inkOf);
export const TURN = 48; // steps until it's around once

/** The globe, turned by `turn` steps. The light comes from the upper left. */
export function globePicture(radius, turn) {
  const size = radius * 2 + 1;
  const sheet = new PixelSheet(size, size);
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const [across, up] = [x / (radius + 0.4), y / (radius + 0.4)];
      if (across * across + up * up > 1) continue;
      const depth = Math.sqrt(1 - across * across - up * up);
      const shine = -across * 0.55 - up * 0.5 + depth * 0.67;
      sheet.put(radius + x, radius + y, inkAt({ latitude: Math.asin(up), longitude: Math.atan2(across, depth) }, turn, shine, hasDot(x + radius, y + radius, 0.5)));
    }
  }
  return sheet.showOn(document.createElement('canvas'));
}

function inkAt({ latitude, longitude }, turn, shine, dot) {
  const row = Math.min(LANDS.length - 1, Math.floor((latitude / Math.PI + 0.5) * LANDS.length));
  const at = (longitude / (Math.PI * 2)) * TURN + turn + TURN * 10;
  const isLand = LANDS[row][Math.floor(at) % TURN] === '#';
  const level = shine > 0.72 || (shine > 0.55 && dot) ? 2 : shine > 0.2 || (shine > 0.02 && dot) ? 1 : 0;
  if (level === 0) return isLand && dot ? SEA_LIGHT : DARK;
  if (isLand) return level === 2 ? LAND_LIGHT : LAND;
  const isNet = Math.abs((at % 6) - 3) < 0.28 || row % 6 === 0;
  return isNet ? NET : level === 2 ? SEA_LIGHT : SEA;
}
