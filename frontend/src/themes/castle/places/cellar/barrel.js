import { shadesOf } from '../../drawing/light.js';

const WOOD = shadesOf(['#1d1217', '#3f261e', '#754a28']);
const SEAM = shadesOf(['#120b10', '#281814', '#4d2f1b']);
const IRON = shadesOf(['#2f2738', '#57464c', '#a0805a']);
const RIM = shadesOf(['#2b1c22', '#5a3826', '#a06a38']);
const PLANK = 5;

/** The end of a barrel that lies there. */
export function paintBarrel(sheet, { x: middleX, y: middleY, radius }, light) {
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const distance = Math.hypot(x, y);
      if (distance > radius + 0.4) continue;
      const inks = distance > radius - 1 ? IRON : distance > radius - 3 ? RIM : (x + 60) % PLANK === 0 ? SEAM : WOOD;
      sheet.put(middleX + x, middleY + y, inks[light(middleX + x, middleY + y)]);
    }
  }
  const tap = middleY + radius - 6;
  sheet.box(middleX - 1, tap, 3, 2, IRON[light(middleX, tap)]);
  sheet.put(middleX, tap + 2, IRON[light(middleX, tap)]);
}
