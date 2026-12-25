import { hasDot, randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { FLOORS } from '../../colors.js';

const [GRASS, BLADE, EARTH, ROOM, SHORE, DARK_SHORE] = ['#101a17', '#1f3328', '#0c1112', FLOORS[0], '#4a3f5c', '#251d31'].map(inkOf);

/** The grass in front, with a hole where the pond is: its water moves, see pond.js. */
export function paintLawn(sheet, { width, foot, wall, pond }) {
  const random = randomFrom(3);
  for (let y = wall; y < foot; y++) {
    for (let x = 0; x < width; x++) {
      const isLost = hasDot(x, y, 1 - (foot - y) / 8);
      sheet.put(x, y, isLost ? ROOM : hasDot(x, y, (y - wall) / 9) ? EARTH : GRASS);
    }
  }
  for (let n = 0; n < width / 3; n++) sheet.box(Math.floor(random() * width), wall - 1 - Math.floor(random() * 2), 1, 2, BLADE);
  for (let x = 0; x < width; x += 1) if (hasDot(x, wall, 0.6)) sheet.put(x, wall, BLADE);
  digPond(sheet, pond);
}

function digPond(sheet, { x: middleX, y: middleY, halfWidth, halfHeight }) {
  for (let y = -halfHeight - 1; y <= halfHeight + 1; y++) {
    for (let x = -halfWidth - 2; x <= halfWidth + 2; x++) {
      const inside = Math.hypot(x / halfWidth, y / halfHeight);
      if (inside <= 1) sheet.put(middleX + x, middleY + y, 0);
      else if (Math.hypot(x / (halfWidth + 2), y / (halfHeight + 1)) <= 1) sheet.put(middleX + x, middleY + y, y < 0 ? DARK_SHORE : SHORE);
    }
  }
}
