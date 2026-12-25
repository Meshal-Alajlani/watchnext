import { randomFrom } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { FLOORS, STONE } from '../colors.js';

// What lies between two rows of the page: the floor of one room, and below it the vault of the next. So scrolling down is
// a walk down through the castle, and it gets darker.

const ARCH = 48; // from one pillar to the next
/** The strip repeats after four arches. Its size is also in styles/rooms.css. */
export const VAULT = { width: ARCH * 4, height: 30, arch: ARCH, ceiling: 9 };
const FLOOR = 6; // the first rows are the floor above
const PILLAR = 3;

/** The strips as CSS variables: --px-between-1 to -4. */
export function vaultSigns() {
  const strips = FLOORS.slice(0, -1).map((above, i) => [`px-between-${i + 1}`, paintVault(above, FLOORS[i + 1], i).toUrl()]);
  return Object.fromEntries(strips);
}

function paintVault(above, below, seed) {
  const sheet = new PixelSheet(VAULT.width, VAULT.height);
  const [stone, joint, light, rim, red, room] = [STONE.wall, STONE.joint, STONE.brick, STONE.rim, STONE.redRim, below].map(inkOf);
  const random = randomFrom(seed + 60);
  sheet.box(0, 0, sheet.width, sheet.height, room);
  for (let x = 0; x < sheet.width; x++) {
    const depth = archAt(x);
    sheet.box(x, 0, 1, depth, stone);
    sheet.put(x, depth, seed > 1 ? red : light); // the edge of the arch
  }
  for (let x = 0; x < sheet.width; x += 12) sheet.box(x + ((seed * 5) % 12), 2, 1, FLOOR - 3, joint);
  for (let n = 0; n < 7; n++) sheet.box(Math.floor(random() * 180), 3 + Math.floor(random() * 2), 6, 1, light);
  sheet.box(0, FLOOR - 1, sheet.width, 1, joint);
  sheet.box(0, 0, sheet.width, 1, rim);
  for (let x = 0; x < sheet.width; x += ARCH) paintCorbel(sheet, x, { stone, rim, light });
  return sheet;
}

/** How deep the stone reaches at x: a pointed arch between two pillars. */
function archAt(x) {
  const fromMiddle = Math.abs(((x % ARCH) + 0.5) / ARCH - 0.5) * 2; // 0 in the middle, 1 at the pillars
  if ((1 - fromMiddle) * (ARCH / 2) < PILLAR) return 24;
  return Math.round(FLOOR + 1 + 15 * fromMiddle ** 2.6 + fromMiddle * 2);
}

/** Where two arches meet. */
function paintCorbel(sheet, x, { stone, rim, light }) {
  for (const seam of [x, x + sheet.width]) {
    sheet.box(seam - 4, 22, 8, 1, light);
    sheet.box(seam - 4, 23, 8, 2, stone);
    sheet.box(seam - 2, 25, 4, 2, stone);
    sheet.box(seam - 1, 27, 2, 1, rim);
  }
}
