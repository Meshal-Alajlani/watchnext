import { hasDot, wavesFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { FAR_CASTLE, paintFarCastle } from '../../drawing/farCastle.js';
import { besideWords } from '../ground.js';

const GROUND = ['#170b18', '#1f0f1f', '#2b1426'].map(inkOf); // from the near end to the far one
const RIM = inkOf('#43192c');
const WAY = ['#33202f', '#4a2b36'].map(inkOf);

/** The hill with the castle on it, and the way up. */
export function paintHill(plan) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  paintFarCastle(sheet, plan.castle, plan.moon);
  paintGround(sheet, plan);
  paintWay(sheet, plan);
  return sheet;
}

function paintGround(sheet, { width, wall, castle, words }) {
  const waves = [wavesFrom(12), wavesFrom(13)];
  const [left, right] = [castle.x - 4, castle.x + FAR_CASTLE.width + 4];
  const low = besideWords({ words }) + 6; // up to here it stays below the words
  for (let x = 0; x < width; x++) {
    const beside = Math.max(0, left - x, x - right);
    const drop = Math.max(beside ** 1.25 * 0.24, (low + 12 - x) * 2);
    const rough = beside ? waves[0](x / 17) * 4 - 2 + waves[1](x / 5) * 1.5 : 0;
    const y = Math.min(wall - 2, Math.round(castle.y + drop + rough));
    sheet.put(x, y, RIM);
    for (let j = y + 1; j < sheet.height; j++) {
      const near = Math.min(1.99, ((j - y) / 14) * 2);
      const step = Math.floor(near);
      sheet.put(x, j, GROUND[2 - Math.min(2, step + (hasDot(x, j, (near - step - 0.6) * 2.5) ? 1 : 0))]);
    }
  }
}

function paintWay(sheet, { way, castle, wall }) {
  way.forEach(({ x, y }, i) => {
    if (y > wall || y < castle.y) return;
    const half = Math.round(1 + (1 - i / way.length) * 3);
    sheet.box(x - half, y, half * 2, 1, WAY[0]);
    if (i % 3 === 0) sheet.box(x - half + 1, y, half, 1, WAY[1]);
  });
}
