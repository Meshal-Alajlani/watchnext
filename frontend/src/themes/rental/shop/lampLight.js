import { hasDot } from '../../pixel/chance.js';
import { rowsOf } from '../../pixel/letters.js';
import { DARK, LIGHT, TEAL } from '../colors.js';

const LAMP = rowsOf(`.......k....... ......khk...... .....httmk..... ....htttmmk.... ...httttmmmk... ..httttttmmmk.. .kkkkkkkkkkkkk.
  ....yLLLLLy.... .....yyyyy.....`);
const COLORS = { k: DARK, h: TEAL.light, t: TEAL.body, m: TEAL.shade, L: LIGHT.core, y: LIGHT.body };
const COLORS_OFF = { ...COLORS, L: '#4a3550', y: '#33263f' };
/** The three steps of light: how wide each is, and how far down it comes. */
const STEPS = [[1, 1], [0.74, 0.82], [0.46, 0.62]];

/**
 * @typedef {object} Lamp
 * @property {number} x
 * @property {number} y       its top. It hangs on a cord
 * @property {number} reach   how far its light comes
 * @property {number} spread  how much wider the light gets with every pixel
 */
const RADIUS = 9;
const BULB = 8; // below the top of the lamp

/** How bright the lamp makes a place: 0 to 3. The edges between two steps are dotted. */
function brightnessOf({ x, y, reach, spread }, atX, atY) {
  const down = atY - y - BULB;
  if (down < 0 || down > reach) return 0;
  const half = RADIUS + down * spread;
  const across = Math.abs(atX - x) / half;
  let brightness = 0;
  STEPS.forEach(([wide, deep], step) => {
    if (across >= wide) return;
    const inside = Math.min((wide - across) * half, reach * deep * (1 - 0.3 * (across / wide) ** 2) - down);
    if (inside > 2 || (inside > 0 && hasDot(atX, atY, inside / 2.5))) brightness = step + 1;
  });
  return brightness;
}

/** Paints a wall in the light of these lamps. tones: its color in the dark, and in the three steps of light */
export function paintLitWall(brush, { x, y, width, height }, lamps, tones) {
  brush(tones[0], x, y, width, height);
  for (let j = y; j < y + height; j++) {
    for (let i = x; i < x + width; i++) {
      const brightness = lamps.reduce((most, lamp) => Math.max(most, brightnessOf(lamp, i, j)), 0);
      if (brightness) brush(tones[brightness], i, j);
    }
  }
}

/** The lamp and its cord. from: where the cord begins */
export function paintLamp(sheet, brush, { x, y }, { from = 0, isOn = true } = {}) {
  brush(DARK, x, from, 1, y - from);
  sheet.stamp(LAMP, x - 7, y, isOn ? COLORS : COLORS_OFF);
}
