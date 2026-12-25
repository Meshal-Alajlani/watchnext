import { hasDot, wavesFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';

const RANGES = [{ color: '#241021', rim: '#4b1d2f', high: 17, seed: 61 }, { color: '#1b0d1c', rim: '#331627', high: 10, seed: 63 }]; // the farthest first
const [MIST, THIN_MIST] = ['#2b1b33', '#21152a'].map(inkOf);
const SEA = 9; // how high the mist lies between the mountains and the castle

/** Far away and below: mountains, and the mist that lies before them like a sea. */
export function paintMountains(sheet, { wall, width, from }) {
  for (const { color, rim, high, seed } of RANGES) {
    const [body, edge] = [color, rim].map(inkOf);
    const waves = [wavesFrom(seed), wavesFrom(seed + 1)];
    for (let x = 0; x < width; x++) {
      const begins = Math.min(1, Math.max(0, x - from + 20) / 40); // low behind the words
      const y = wall - Math.round((5 + waves[0](x / 38) * high + waves[1](x / 9) * 3) * (0.35 + 0.65 * begins));
      sheet.box(x, y, 1, wall - y, body);
      sheet.put(x, y, edge);
    }
  }
  const waves = wavesFrom(65);
  for (let x = 0; x < width; x++) {
    const top = wall - SEA + Math.round(waves(x / 21) * 5);
    for (let y = top; y < wall; y++) if (hasDot(x, y, (y - top + 1) / 5)) sheet.put(x, y, y - top > 4 ? MIST : THIN_MIST);
  }
}
