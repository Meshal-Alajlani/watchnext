import { randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';

// The mountains are real shapes: ridges grow from each peak, they make a map of heights, and every side of it is
// painted in the light or in the shade.

const DEPTH = 62; // how far the map goes from the front to the back

/** @returns {PixelSheet} the near range, and a pale one far behind it */
export function paintMountains({ width, foot, horizon, peaks, farPeaks }, palette) {
  const sheet = new PixelSheet(width, foot);
  const base = horizon + 8;
  const haze = palette.far.map((color, i) => mix(color, palette.far[3], i < 3 ? 0.5 : 0));
  const highest = Math.max(...peaks.map(([, height]) => height));
  paintRange(sheet, farPeaks, base, { seed: 21, snow: palette.far, rock: haze, snowLine: 14, slope: 1.5 });
  paintRange(sheet, peaks, base, { seed: 6, snow: palette.snow, rock: palette.rock, snowLine: highest * 0.4, slope: 1.35 });
  return sheet;
}

function paintRange(sheet, peaks, base, { seed, snow, rock, snowLine, slope }) {
  const random = randomFrom(seed);
  const ridges = peaks.filter(([, height]) => height > 5).flatMap(([x, height]) => growRidges(random, x, DEPTH - 16, height));
  const heightAt = mapHeights(ridges, sheet.width, slope);
  const waves = wavesFrom(seed + 5);
  const snowInks = snow.map(inkOf);
  const rockInks = rock.map(inkOf);

  for (let x = 0; x < sheet.width; x++) {
    let top = sheet.height; // what lies in front hides what is behind it
    for (let z = 0; z < DEPTH; z++) {
      const height = heightAt(x, z);
      const y = Math.round(base - height - z * 0.22);
      if (height <= 0 || y >= top) continue;
      const tone = toneAt(heightAt, x, z);
      const ragged = (waves(x * 0.42 + z * 0.3) - 0.5) * 20 + (waves(x * 0.11 + 40) - 0.5) * 10 + [0, -2, 3, 0][tone];
      const ink = (height > snowLine + ragged ? snowInks : rockInks)[tone];
      for (let j = Math.max(0, y); j < Math.min(top, sheet.height); j++) sheet.put(x, j, ink);
      top = y;
    }
  }
  sheet.tidy();
  sheet.tidy();
}

/** 0 in full light, 3 in the shade: it depends on where this side of the mountain looks. */
function toneAt(heightAt, x, z) {
  const acrossSlope = (heightAt(x + 1, z) - heightAt(x - 1, z)) / 2;
  const depthSlope = (heightAt(x, z + 1) - heightAt(x, z - 1)) / 2;
  const light = (-acrossSlope * 0.78 + depthSlope * 0.34 + 0.45) / Math.hypot(acrossSlope, depthSlope, 1);
  if (light > 0.7) return 0;
  if (light > 0.36) return 1;
  return light > -0.02 ? 2 : 3;
}

/** The ridges of one mountain, [x, z, height, x2, z2, height2]: to both sides and towards us, with smaller ones leaving them. */
function growRidges(random, peakX, peakZ, peakHeight) {
  const ridges = [];
  const towardsUs = -Math.PI / 2;
  const grow = (startX, startZ, startHeight, direction, drop, level) => {
    let [x, z, height] = [startX, startZ, startHeight];
    let side = random() < 0.5 ? 1 : -1;
    for (let n = 0; height > 2 && n < 14; n++) {
      const length = (level ? 4 : 6) + random() * 6;
      const turn = direction + (random() - 0.5) * 1.2;
      const end = [x + Math.cos(turn) * length, z + Math.sin(turn) * length, height - length * drop * (0.45 + random() * 1.1)];
      ridges.push([x, z, height, ...end]);
      if (level < 2 && (level === 0 || n % 2)) {
        const isSideRidge = level === 0 && Math.abs(Math.sin(direction)) < 0.5;
        const next = isSideRidge ? towardsUs + (random() - 0.5) * 0.9 : direction + side * (0.7 + random() * 0.5);
        grow(end[0], end[1], end[2] - 0.5, next, drop * 1.25, level + 1);
        side = -side;
      }
      [x, z, height] = end;
    }
  };
  grow(peakX, peakZ, peakHeight, 0.1, 0.8, 0);
  grow(peakX, peakZ, peakHeight, Math.PI - 0.1, 0.8, 0);
  grow(peakX, peakZ, peakHeight, towardsUs + (random() - 0.5) * 0.7, 0.82, 0);
  return ridges;
}

/** Returns a function that gives the height at a place: that of the highest ridge, falling to its sides. */
function mapHeights(ridges, width, slope) {
  const heights = new Float32Array(width * DEPTH);
  for (const [x1, z1, height1, x2, z2, height2] of ridges) {
    const [dx, dz] = [x2 - x1, z2 - z1];
    const reach = height1 / slope;
    const lengthSquared = dx * dx + dz * dz || 1;
    const lastZ = Math.min(DEPTH, Math.max(z1, z2) + reach);
    const lastX = Math.min(width, Math.max(x1, x2) + reach);
    for (let z = Math.max(0, Math.floor(Math.min(z1, z2) - reach)); z < lastZ; z++) {
      for (let x = Math.max(0, Math.floor(Math.min(x1, x2) - reach)); x < lastX; x++) {
        const part = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / lengthSquared));
        const [aside, behind] = [x - x1 - dx * part, z - z1 - dz * part];
        const height = height1 + (height2 - height1) * part - slope * Math.sqrt(aside * aside + behind * behind); // hypot() is slow
        if (height > heights[z * width + x]) heights[z * width + x] = height;
      }
    }
  }
  const within = (value, end) => Math.max(0, Math.min(end - 1, value));
  return (x, z) => heights[within(z, DEPTH) * width + within(x, width)];
}
