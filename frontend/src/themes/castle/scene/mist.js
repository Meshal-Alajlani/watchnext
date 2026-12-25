import { hasDot, wavesFrom } from '../../pixel/chance.js';
import { inkOf } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';

const TILE = { width: 256, height: 18 };
const MEETING = 48; // over this width the end of the tile turns into its beginning

/** A bank of mist, made of dots. It repeats sideways. */
function paintBank(color, seed) {
  const sheet = new PixelSheet(TILE.width, TILE.height);
  const [waves, ink] = [wavesFrom(seed), inkOf(color)];
  const looping = (x, scale) => {
    const part = Math.max(0, (x - TILE.width + MEETING) / MEETING);
    return waves(x / scale) * (1 - part) + waves((x - TILE.width) / scale + 128) * part;
  };
  for (let x = 0; x < TILE.width; x++) {
    for (let y = 0; y < TILE.height; y++) {
      const thick = looping(x, 26) * 1.1 + looping((x + y * 9) % TILE.width, 11) * 0.5 - 0.65;
      const inside = 1 - Math.abs(y / TILE.height - 0.68) * 2.4;
      if (hasDot(x, y, thick * inside * 1.5)) sheet.put(x, y, ink);
    }
  }
  return sheet.showOn(document.createElement('canvas'));
}

/** Returns a function that draws the mist along the foot of the castle. It drifts by one pixel now and then. */
export function mistOver() {
  const banks = [
    { picture: paintBank('#2b1b33', 51), speed: 0.5, up: 25 },
    { picture: paintBank('#1f1428', 52), speed: -0.25, up: 15 },
  ];
  return (pen, { width, wall }, frame) => {
    for (const { picture, speed, up } of banks) {
      const shift = (((frame * speed) % TILE.width) + TILE.width) % TILE.width;
      for (let x = Math.floor(shift) - TILE.width; x < width; x += TILE.width) pen.drawImage(picture, x, wall - up);
    }
  };
}
