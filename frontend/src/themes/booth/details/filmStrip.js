import { dab } from '../../pixel/effect.js';
import { openSeasonLine } from '../../pixel/seasonLine.js';
import { BEAM, METAL } from '../colors.js';

const REEL = 9; // the room for one, at both ends
const MOVES_ON = [3, 2, 1, 0]; // how far the film still has to go, step by step

/** The season as a film: every episode is one picture. It runs from the left reel through the gate to the right one. */
export const threadFilm = (line) =>
  openSeasonLine(line, { heights: { high: 8, low: 4 }, markRoom: 3, steps: MOVES_ON.length, pause: 60, draw: drawFilm });

function drawFilm(pen, { width, height, isLow, count, done, share, step }) {
  const ends = isLow ? 0 : REEL;
  const room = width - 2 * ends;
  const pictures = Math.ceil(count / share);
  const each = Math.floor(room / pictures);
  const film = { x: ends + ((room - each * pictures) >> 1), y: isLow ? 1 : 2, height: isLow ? 2 : 4 };
  const left = step >= 0 ? MOVES_ON[step] : 0;
  const current = done < count ? Math.floor(done / share) : -1;

  dab(pen, METAL.shade, ends - 2, film.y - 1, room + 4, film.height + 2);
  for (let i = 0; i < pictures; i++) {
    const x = film.x + i * each - left;
    if (x < ends) continue;
    dab(pen, i === current ? BEAM.core : i < current || current < 0 ? BEAM.body : METAL.edge, x, film.y, each - 1, film.height);
  }
  if (current >= 0 && !left) drawGate(pen, film.x + current * each, each, height);
  if (isLow) return;
  drawReel(pen, 4, 1 - done / count);
  drawReel(pen, width - 4, done / count);
}

/** It holds the picture that comes next. */
function drawGate(pen, x, each, height) {
  dab(pen, BEAM.core, x - 1, 0, each + 1);
  dab(pen, BEAM.core, x - 1, height - 1, each + 1);
  if (each < 5) return;
  dab(pen, BEAM.core, x - 1, 0, 1, height);
  dab(pen, BEAM.core, x + each - 1, 0, 1, height);
}

/** full: how much film is on it, 0 to 1 */
function drawReel(pen, middle, full) {
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      const away = Math.hypot(x, y);
      if (away >= 3.6) continue;
      dab(pen, away < 1 ? BEAM.core : away < 1.2 + full * 2 ? BEAM.shade : away > 2.7 ? METAL.light : METAL.body, middle + x, 4 + y);
    }
  }
}
