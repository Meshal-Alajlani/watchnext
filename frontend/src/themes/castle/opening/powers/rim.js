import { blend, partOf, slowEnd } from './time.js';

const BLOOD = { edge: '#1e060e', body: '#7c0719', side: '#9a0d1f', surface: '#d00114' };

/** Blood that stands around a poster like in a glass, but never closes above it. level: 0 empty, 1 full. throb: 0 to 1 */
export function drawRim(pen, poster, level, throb) {
  const [x, y, right, bottom] = [poster.x, poster.y, poster.x + poster.width, poster.y + poster.height].map((value) => Math.round(value / 2));
  const surface = Math.round(blend(bottom, y + (bottom - y) * 0.1, level));
  const usual = Math.max(2.5, Math.min(4, poster.width / 50)) * (1 + 0.5 * throb);
  const thickAt = (place, below) => Math.max(1, Math.round((usual + Math.sin(place / 9)) * Math.min(1, 0.2 + below / 24))); // uneven like a vein, and thin at its top

  for (let row = surface; row < bottom; row++) {
    const thick = thickAt(row, row - surface);
    drawBlood(pen, x, row, -1, 0, thick);
    drawBlood(pen, right - 1, row, 1, 0, thick);
  }
  for (let column = x - Math.round(usual); column < right + Math.round(usual); column++) {
    const beyond = Math.max(x - column, column - right + 1, 0); // round corners
    drawBlood(pen, column, bottom - 1, 0, 1, Math.max(1, thickAt(column, bottom - surface + 6) - Math.round(beyond * 0.7)));
  }
  if (level <= 0 || level >= 1) return;
  pen.fillStyle = BLOOD.surface; // the light on it
  for (const side of [x - 1, right]) pen.fillRect(side, surface, 1, 5);
}

/** How high it stands: higher after every swallow, and when the color goes back it runs out. null: nothing to see any more */
export function levelAt(ms, { swallows, full, gives }) {
  const empty = blend(...gives, 0.45);
  const drunk = swallows.reduce((now, [, end], i) => blend(now, full[i], slowEnd(partOf(ms, [end - 30, end + 60]))), 0);
  const level = drunk - partOf(ms, [gives[0], empty]);
  return level < 0 || ms >= empty ? null : level;
}

/** One pixel wide, from the poster outward. */
function drawBlood(pen, x, y, aside, below, thick) {
  for (let away = 1; away <= thick + 1; away++) {
    pen.fillStyle = away > thick ? BLOOD.edge : away === Math.ceil(thick / 2) && thick > 2 ? BLOOD.side : BLOOD.body;
    pen.fillRect(x + aside * away, y + below * away, 1, 1);
  }
}
