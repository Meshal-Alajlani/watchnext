import { GILT_COLORS } from '../../colors.js';
import { dab } from '../../../pixel/effect.js';
import { Moment } from '../../hall/Moment.js';

const KNOCKS = 1700; // milliseconds
const [NIGHT, GLOW] = ['#d9584c', '#8c2434'];
const EYES_AFTER = 0.45; // of that time

/** Whoever knocks gets an answer: the door gives way a little, the red moon shines through the gap, and somebody looks in. */
export function liveAtDoor({ redraw }) {
  const knocking = new Moment(KNOCKS, redraw);
  return {
    draw: (pen, { leaf, board }) => {
      if (!leaf) return;
      const part = knocking.time / KNOCKS;
      const shake = knocking.isOn && part < 0.6 ? Math.round(Math.sin(knocking.time / 38) * 1.4) : 0;
      if (knocking.isOn) drawGap(pen, leaf, part);
      if (!board) drawBar(pen, leaf, shake);
    },
    touchables: ({ leaf }) => (leaf ? [{ x: leaf.x - leaf.half, y: leaf.top, right: leaf.x + leaf.half, bottom: leaf.bottom }] : []),
    touch: () => knocking.start(),
    ends: [() => knocking.end()],
  };
}

function drawGap(pen, { x, top, bottom }, part) {
  const wide = Math.round(Math.sin(part * Math.PI) * 2);
  dab(pen, GLOW, x - wide - 1, top + 6, wide * 2 + 3, bottom - top - 6);
  dab(pen, NIGHT, x - wide, top + 4, wide * 2 + 1, bottom - top - 4);
  if (part < EYES_AFTER || wide < 2) return;
  dab(pen, '#050308', x - 2, top + 16, 5, bottom - top - 16);
  dab(pen, '#ff4a45', x - 1, top + 20);
  dab(pen, '#ff4a45', x + 1, top + 20);
}

/** One heavy bar in two rings. */
function drawBar(pen, { x, top, bottom, half }, shake) {
  const y = Math.round(top + (bottom - top) * 0.62) + shake;
  dab(pen, '#1a0f0a', x - half + 3, y + 5, half * 2 - 5, 1);
  dab(pen, '#4a2d1a', x - half + 3, y, half * 2 - 5, 5);
  dab(pen, '#6b4426', x - half + 3, y, half * 2 - 5, 1);
  for (const side of [-1, 1]) {
    dab(pen, GILT_COLORS[1], x + side * Math.round(half * 0.55) - 2, y - 2, 4, 9);
    dab(pen, GILT_COLORS[2], x + side * Math.round(half * 0.55) - 2, y - 2, 1, 9);
  }
}
