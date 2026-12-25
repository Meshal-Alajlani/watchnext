import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { FLAME, STONE } from '../../colors.js';
import { paintClock } from '../../drawing/clock.js';
import { paintBattlement, paintPointedRoof } from '../../drawing/tower.js';

const NEAR = { body: '#0f0914', brick: STONE.wall, lit: STONE.redRim, shade: '#2c2139' };
const FAR = { body: '#190e1d', brick: '#1f1224', lit: '#4b1f33', shade: '#251831' }; // the air before them is thick
const CLOCK = 5; // from its middle to its edge
const LOST = 8; // over so many rows a far tower gets lost in the mist
const [WARM, BRIGHT, DIM, DARK] = [FLAME.edge, FLAME.body, '#8a4527', '#060409'].map(inkOf);

/** The towers around, and the windows somebody has lit. */
export function paintTowers(sheet, plan) {
  const random = randomFrom(12);
  plan.towers.forEach((tower) => paintTower(sheet, tower, plan, random));
  plan.windows.forEach(({ x, y, isNear }, i) => {
    const isLit = i < plan.lit;
    if (!isNear) sheet.box(x, y, 1, 2, isLit ? DIM : DARK);
    else sheet.box(x, y, 2, 3, isLit ? WARM : DARK);
    if (isNear && isLit) sheet.box(x, y + 1, 1, 2, BRIGHT);
  });
}

function paintTower(sheet, { x, top, width, isNear, hasRoof, hasClock }, { wall, moon }, random) {
  const colors = isNear ? NEAR : FAR;
  const [body, brick, lit, shade] = [colors.body, colors.brick, colors.lit, colors.shade].map(inkOf);
  const [left, right] = moon.x < x + width / 2 ? [lit, shade] : [shade, lit];
  for (let y = top; y < wall; y++) {
    for (let i = 0; i < width; i++) {
      if (!isNear && hasDot(x + i, y, 1 - (wall - 2 - y) / LOST)) continue;
      sheet.put(x + i, y, i === 0 ? left : i === width - 1 ? right : body);
    }
  }
  if (isNear) for (let n = 0; n < (width * (wall - top)) / 40; n++) sheet.box(x + 1 + Math.floor(random() * (width - 4)), top + 3 + Math.floor(random() * (wall - top - 3)), 3, 1, brick);
  const end = { x: x - 1, y: top, width: width + 2 };
  if (hasRoof) paintPointedRoof(sheet, end, { body, left, right });
  else paintBattlement(sheet, end, { body, rim: isNear ? inkOf(STONE.rim) : shade });
  if (hasClock) paintClock(sheet, x + (width >> 1), top + 8, CLOCK);
}
