import { followPresses } from '../../pixel/presses.js';

/** Whoever presses a lamp switches the shop's light off or on. A lamp is small, so near it counts too. */
export const switchLampsOnClick = (shop) =>
  followPresses(
    () => shop.lamps.map(({ x, y }) => ({ x: x - 11, y: y - 4, right: x + 11, bottom: y + 14 })),
    () => shop.switchLamps(),
  );
