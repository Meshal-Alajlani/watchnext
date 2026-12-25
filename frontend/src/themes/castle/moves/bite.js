import { dab, placeOf, playEffect } from '../../pixel/effect.js';
import { bothHalves, rowsOf, spriteOf } from '../../pixel/letters.js';
import { BLOOD } from '../colors.js';

const FPS = 16;
const OPEN = [26, 9, 0, 0, 4, 14, 30]; // how far the jaws are apart, frame by frame
const BITES_AT = 2;
const RUNS = 11; // frames the blood runs down

// The jaws from in front: g is the gum, k an outline that keeps them visible on a bright poster.
const UPPER = `kkkkkkkkkkkkkkkkkk kggggggggggggggggg kgGgggGggggGggggGG kggggkgggkgggkgggg kkkwwwwkwwwkwwwkwww .kwwwwskwwskwwskwws .kwwwwskwwskwwskwws
  .kwwwwskkkkkkkkkkk .kwwwwsk .kwwwwsk ..kwwsk ..kwwsk ..kwwsk ..kwsk
  ...kwk ...kwk ....k`;
const LOWER = `.......k ......kwk ......kwk .....kwwsk .....kwwskkkkkkkkk .....kwwskwwkwwkww .....kwwskwwkwwkww
  ....kkkkkkkkkkkkkk ....kggggggggggggg ....kgGggGggGggGgg ....kkkkkkkkkkkkkk`;
const COLORS = { k: '#17040a', g: BLOOD.deep, G: BLOOD.body, w: '#f4ebe2', s: '#b9a5a6' };
const HALF = 18;
const FANG = 14; // from the middle to the tip of a fang

let jaws = null; // drawn once, at the first bite

/** Like: jaws close on the poster and leave two marks, from which the blood runs down. */
export function bite(rect) {
  jaws ??= { upper: jawOf(UPPER), lower: jawOf(LOWER) };
  const area = placeOf(rect);
  const neck = neckOf(area);
  const draw = (pen, frame) => {
    if (frame >= BITES_AT) drawMarks(pen, neck, frame - BITES_AT);
    if (frame === BITES_AT) frameArea(pen, area);
    if (frame >= OPEN.length) return;
    pen.drawImage(jaws.upper, neck.x - HALF + 1, neck.y - jaws.upper.height + 3 - OPEN[frame]);
    pen.drawImage(jaws.lower, neck.x - HALF + 1, neck.y + 1 + OPEN[frame]);
  };
  playEffect(((BITES_AT + RUNS) * 1000) / FPS, draw, { fps: FPS });
}

/** Undone: the blood goes back, and the marks close. */
export function heal(rect) {
  const neck = neckOf(placeOf(rect));
  playEffect(480, (pen, frame) => drawMarks(pen, neck, 6 - frame), { fps: FPS });
}

const jawOf = (rows) => spriteOf(bothHalves(rowsOf(rows).map((row) => row.padEnd(HALF, '.')), 1), COLORS);

const neckOf = ({ x, y, width, height }) => ({ x: Math.round(x + width / 2), y: Math.round(y + height * 0.45) });

function drawMarks(pen, { x: middle, y }, age) {
  if (age < 0) return;
  for (const side of [-1, 1]) {
    const x = middle + side * FANG;
    dab(pen, BLOOD.deep, x - 2, y - 1, 5, 4);
    dab(pen, '#17040a', x - 1, y - 1, 3, 3);
    const run = Math.round(age * (side < 0 ? 3 : 2));
    if (run < 1) continue;
    dab(pen, BLOOD.body, x - 1, y + 2, 2, run);
    dab(pen, BLOOD.bright, x - 1, y + 2, 1, run);
    dab(pen, BLOOD.body, x - 2, y + 2 + run, 4, 3);
    dab(pen, BLOOD.bright, x - 1, y + 3 + run);
  }
}

/** The whole poster feels it. */
function frameArea(pen, { x, y, width, height }) {
  for (const [color, inset] of [[BLOOD.bright, 0], [BLOOD.deep, 1]]) {
    dab(pen, color, x + inset, y + inset, width - 2 * inset);
    dab(pen, color, x + inset, y + height - 1 - inset, width - 2 * inset);
    dab(pen, color, x + inset, y + inset, 1, height - 2 * inset);
    dab(pen, color, x + width - 1 - inset, y + inset, 1, height - 2 * inset);
  }
}
