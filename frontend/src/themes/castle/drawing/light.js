import { hasDot } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';

// Things in the castle have a row of colors, from the one in the dark to the one in full light.

/** @typedef {{x: number, y: number, reach: number}} Lamp */

/** @param {string[]} colors  from dark to bright */
export const shadesOf = (colors) => colors.map(inkOf);

/**
 * Returns a function that says how bright a pixel is: 0 in the dark, up to `steps` - 1 beside a lamp. From one step to the
 * next it goes with a few dots.
 * @param {Lamp[]} lamps
 */
export function lightOf(lamps, steps = 3) {
  return (x, y) => {
    let light = 0;
    for (const lamp of lamps) light = Math.max(light, 1 - Math.hypot(x - lamp.x, (y - lamp.y) * 1.15) / lamp.reach);
    const at = light * steps * 0.999;
    const step = Math.floor(at);
    const isNext = hasDot(x, y, (at - step - 0.5) * 2.4 + 0.5 - 0.6);
    return Math.min(steps - 1, step + (isNext ? 1 : 0));
  };
}
