import { mix } from '../../../pixel/colors.js';
import { dab } from '../../../pixel/effect.js';
import { bothHalves, rowsOf, spriteOf } from '../../../pixel/letters.js';
import { Moment } from '../../hall/Moment.js';
import { followComing } from './coming.js';

const RINGS = 2200; // milliseconds
const WAITS = [30, 9]; // the next one is quiet for so many frames, and then it moves a little
const BRASS = { g: '#d8a656', G: '#a2752f', d: '#5f431d', l: '#d8a656', k: '#2a190d' };
const DULL = { g: '#5b4022', G: '#46301a', d: '#2b1c10', l: '#5b4022', k: '#1c110a' };
const BELL = bothHalves(rowsOf('.....GG ...GggG ..Gglgg ..Gglgg .Gggllg .Gggllg .Ggglgg .GGgggg GGggggg Gdddddd dGGgggg .dddddd'), 1);
const SPRING = 11; // long

/** A bell that rings swings on its spring, less and less. */
export function liveWithBells({ redraw, repaint }) {
  const [used, unused] = [BRASS, DULL].map((colors) => spriteOf(BELL, colors));
  const ringing = new Moment(RINGS, redraw);
  let rung = -1;

  const swingOf = (i, isUsed, frame) => {
    if (ringing.isOn) {
      const late = ringing.time - Math.abs(i - rung) * 110; // it goes on to the ones beside it
      return late < 0 ? 0 : Math.round(Math.sin(late / 62) * 5 * (1 - late / RINGS));
    }
    const time = frame % (WAITS[0] + WAITS[1]);
    return i === 0 && isUsed && time > WAITS[0] ? (time & 1 ? 1 : -1) : 0;
  };
  return {
    draw: (pen, { row }, frame) => {
      row.forEach(({ x, y, isUsed }, i) => drawBell(pen, isUsed ? used : unused, { x, y: y + 3 }, swingOf(i, isUsed, frame), isUsed ? BRASS : DULL));
    },
    touchables: ({ row }) => row.map(({ x, y }) => ({ x: x - 11, y: y - 6, right: x + 11, bottom: y + SPRING + BELL.length + 6 })),
    touch: (_, which) => {
      rung = which;
      ringing.start();
    },
    ends: [followComing(repaint), () => ringing.end()],
  };
}

function drawBell(pen, sprite, { x, y }, swing, colors) {
  for (let i = 0; i < SPRING; i++) {
    const bent = x + Math.round((swing * i * i) / (SPRING * SPRING));
    const isFront = i % 4 < 2;
    dab(pen, isFront ? colors.g : colors.d, bent - 2 + (i % 4 === 0 || i % 4 === 3 ? 1 : 0), y + i, i % 2 ? 4 : 3);
  }
  const [left, top] = [x + swing - (sprite.width >> 1), y + SPRING];
  dab(pen, colors.k, x + Math.round(swing * 1.7) - 1, top + sprite.height - 1, 3, 3);
  pen.drawImage(sprite, left, top);
  dab(pen, mix(colors.g, '#fff0c0', 0.6), left + 4, top + 2, 1, 5);
}
