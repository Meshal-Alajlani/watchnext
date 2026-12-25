import { EYES } from '../../../castle/colors.js';
import { NEAR_COUNT, nearCountIn } from '../../hall/count.js';
import { dab } from '../../../pixel/effect.js';
import { bothHalves, rowsOf, spriteOf } from '../../../pixel/letters.js';

const PAINTED = { h: '#1c120f', H: '#33231b', f: '#b8977c', s: '#7d5c48', b: '#1c120f', m: '#6d2a26', w: '#d9c3a0', c: '#0c0706', o: '#3b2a1c' };

// The others, from the bust up: with a high collar, with long hair, with a beard, and with a hood.
const OTHERS = [
  '....hhhh ...hhhhh ...hffff ...hffff ...hffff ....ffff .r..ffmm .rr..fff ..rr.fff .crrrrff ccccrrrw cccccrrr cccccccr cccccccc cccccccc',
  '....hhhh ..hhhhhh ..hhffff ..hhffff ..hhffff ..hhffff ..hhffmm ..hhhfff ..hhhhff .hhhhfff .hhhhccw chhhhccc chhhcccc cchhcccc cccccccc',
  '...hhhhh ..hhhhhh ..hhffff ...hffff ...fffff ...fffff ...hhhhh ...hhhmm ....hhhh ....hhhh .ccccchh cccccccc cccccccc cccccccc cccccccc',
  '....cccc ..cccccc ..ccffff .cccffff .cccffff .cccffff .cccffmm .ccccfff .cccccff .ccccccf cccccccc cccccccc cccccccc cccccccc cccccccc',
].map((rows) => bothHalves(rowsOf(rows)));
const CLOTHES = [ // and hair
  { c: '#2a0c10', r: '#711824', h: '#3a241a' },
  { c: '#3a2412', h: '#8a5a30' },
  { c: '#2a201c', h: '#8c7f76' },
  { c: '#401018' },
];
const OTHER_EYES = 4; // the row

/** Returns how to draw who is in a portrait. look: where they look. near: whether the light is right before them */
export function family() {
  const count = nearCountIn(PAINTED);
  const others = OTHERS.map((rows, i) => spriteOf(rows, { ...PAINTED, ...CLOTHES[i] }));

  return (pen, { x, y, across, high, who }, { look, areOpen, isNear }) => {
    const sprite = who === 0 ? count : others[who - 1];
    const wide = Math.min(sprite.width, across * 2 + 1);
    const top = y + high - Math.min(sprite.height, high - 2);
    const from = (sprite.width - wide) >> 1;
    pen.drawImage(sprite, from, 0, wide, y + high - top, x - (wide >> 1), top, wide, y + high - top);
    const color = isNear ? EYES : '#e8c48a';
    if (who === 0) {
      for (const at of NEAR_COUNT.eyes.at) {
        dab(pen, areOpen ? '#2a1712' : PAINTED.s, x + at, top + NEAR_COUNT.eyes.y, 3);
        if (areOpen) dab(pen, color, x + at + 1 + look, top + NEAR_COUNT.eyes.y);
      }
      return;
    }
    for (const at of [-3, 1]) {
      dab(pen, areOpen ? '#2a1712' : PAINTED.s, x + at, top + OTHER_EYES, 2);
      if (areOpen) dab(pen, color, x + at + (look > 0 ? 1 : 0), top + OTHER_EYES);
    }
  };
}
