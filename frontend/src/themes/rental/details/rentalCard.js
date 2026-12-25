import { dab } from '../../pixel/effect.js';
import { rowsOf } from '../../pixel/letters.js';
import { openSeasonLine } from '../../pixel/seasonLine.js';
import { DARK, FLOORS, PAPER, PLUM, TEAL } from '../colors.js';

const PUNCH = rowsOf('.kkkkkkkk. khhhhhhhhk ktttttttmk ktttttttmk kmmmmmmmmk .kkkkkkkk. ...kddk... ...kddk...');
const COLORS = { k: DARK, h: TEAL.light, t: TEAL.body, m: TEAL.shade, d: PLUM.dust };
const COMES_DOWN = [-5, 0, 0, -4]; // where the punch is, step by step
const BITES = 1; // from this step on there is a hole

/** The season as a rental card: a hole is punched for every episode seen. In a long season several share one. */
export const fillRentalCard = (line) =>
  openSeasonLine(line, { heights: { high: 20, low: 6 }, markRoom: 4, steps: COMES_DOWN.length, pause: 70, draw: drawCard });

function drawCard(pen, { width, height, isLow, count, done, share, step }) {
  const tall = isLow ? 6 : 8;
  const top = height - tall;
  const marks = Math.ceil(count / share);
  const pitch = Math.max(3, Math.min(12, Math.floor((width - 6) / marks)));
  const size = Math.min(isLow ? 2 : 4, pitch - 1);
  const punched = step >= 0 && step < BITES ? done - 1 : done;

  drawPaper(pen, width, top, tall);
  for (let mark = 0; mark < marks; mark++) {
    const x = 4 + mark * pitch;
    const isSeen = Math.min(count, (mark + 1) * share) <= punched;
    if (isSeen) drawHole(pen, x, top + 2, size, tall - 4);
    else dab(pen, PAPER.shade, x + (size >> 1) - (size > 3 ? 1 : 0), top + (tall >> 1) - 1, size > 3 ? 2 : 1, isLow ? 1 : 2);
  }
  if (step < 0 || isLow) return;
  const newest = Math.max(0, Math.ceil(done / share) - 1);
  drawPunch(pen, 4 + newest * pitch + (size >> 1), top - 5 + COMES_DOWN[step]);
}

/** Its first corner is cut, so it goes into the box the right way round. */
function drawPaper(pen, width, top, tall) {
  dab(pen, PAPER.body, 0, top, width, tall);
  dab(pen, '#fff0c8', 0, top, width);
  dab(pen, PAPER.shade, 0, top + tall - 1, width);
  dab(pen, PAPER.shade, width - 1, top, 1, tall);
  pen.clearRect(0, top, 2, 1);
  pen.clearRect(0, top, 1, 2);
}

function drawHole(pen, x, y, width, height) {
  dab(pen, FLOORS[0], x, y, width, height);
  if (height > 2) dab(pen, '#fff0c8', x, y + height, width);
}

function drawPunch(pen, middle, y) {
  PUNCH.forEach((row, j) => [...row].forEach((letter, i) => COLORS[letter] && dab(pen, COLORS[letter], middle - 5 + i, y + j)));
}
