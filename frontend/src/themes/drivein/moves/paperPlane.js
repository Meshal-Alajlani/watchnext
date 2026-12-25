import { wantsCalm } from '../../pixel/calm.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { flippedSprite, rowsOf, spriteOf } from '../../pixel/letters.js';

const LEVEL = rowsOf('oo owoo .owwooo .owwwwwooo ..owwwwwwwooo ..ovvvvvvvvvwo ..oddddwwooo ..oddwoo ..owoo ..oo');
const RISING = rowsOf(`..........ow .......oowwo ....oowwwwo .oowwwwwvwo owwwwwwvwo .oowwwvvwo ...oovvwo ...odvowo ...oddowo
  ...od..oo ...o`);
const FALLING = [...RISING].reverse();
const COLORS = { o: '#0b1026', w: '#fbf6e6', v: '#c9cfe0', d: '#8391b5' };
const FLIGHT = 240; // milliseconds

/** Watchlist: the title folds into a paper plane and flies in an arc to the Watchlist tab, which nods when it lands. */
export function sendPlane(from, tab, palette) {
  const start = middleOf(placeOf(from));
  const end = middleOf(placeOf(tab.getBoundingClientRect()));
  const planes = planesFor(end.x < start.x);
  const arc = 34 * (end.y < start.y ? 0.3 : 1);
  const placeAt = (part) => ({
    x: start.x + (end.x - start.x) * part,
    y: start.y + (end.y - start.y) * part * part - Math.sin(part * Math.PI) * arc,
  });

  const draw = (pen, frame) => {
    const part = Math.min(1, (frame + 0.6) / 4.6);
    drawTrail(pen, part, placeAt, palette.leaf[1]);
    const place = placeAt(part);
    const next = placeAt(Math.min(1, part + 0.05));
    const tilt = (next.y - place.y) / (Math.abs(next.x - place.x) + 0.5);
    const plane = tilt < -0.35 ? planes.rising : tilt > 0.6 ? planes.falling : planes.level;
    pen.drawImage(plane, Math.round(place.x - 6), Math.round(place.y - 5));
  };
  playEffect(FLIGHT, draw, { fps: 21 });
  setTimeout(() => briefly(tab, 'dv-nod', 200), wantsCalm() ? 0 : FLIGHT - 10);
}

const middleOf = ({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2 });

function planesFor(isToTheLeft) {
  const plane = (rows) => {
    const sprite = spriteOf(rows, COLORS);
    return isToTheLeft ? flippedSprite(sprite) : sprite;
  };
  return { level: plane(LEVEL), rising: plane(RISING), falling: plane(FALLING) };
}

function drawTrail(pen, part, placeAt, color) {
  for (let i = 1; i < 7; i++) {
    const behind = part - i * 0.045;
    if (behind <= 0) return;
    const { x, y } = placeAt(behind);
    dab(pen, color, Math.round(x), Math.round(y), i < 3 ? 2 : 1);
  }
}
