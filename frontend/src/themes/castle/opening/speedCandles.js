import { SPEEDS } from '../../../domain/speeds.js';
import { hasDot } from '../../pixel/chance.js';
import { mix } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { spriteOf } from '../../pixel/letters.js';
import { openScene } from '../../pixel/scene.js';
import { BONE, FLAME } from '../colors.js';
import { blend, partOf } from './powers/time.js';

const HEIGHT = 58; // in our pixels, twice that is in opening.css
const FLOOR = HEIGHT - 9; // where the candles stand
const SIDE = 24; // from the end of the ledge to the first candle, so a finger still reaches it
const WAX = [7, 16, 27]; // how tall, for every speed
const LIT = { light: BONE, body: FLAME.wax, shade: FLAME.waxShade };
const HALO = { outer: '#2e1720', inner: '#5c2a1c', far: 20 };
const FPS = 6;
const HOP = 170; // milliseconds from one candle to the next
const FIRE = { e: FLAME.edge, b: FLAME.body, c: FLAME.core };
const FLAMES = [
  ['..e..', '..b..', '.bb..', '.bcb.', 'ebcbe', '.bcb.', '..b..'],
  ['...e.', '..b..', '..bb.', '.bcb.', 'ebcbe', '.bcb.', '..b..'],
  ['..e..', '..e..', '..b..', '.bbb.', '.bcb.', 'ebcbe', '.bcb.', '..b..'],
].map((rows) => spriteOf(rows, FIRE));

/**
 * The speed as candles on a ledge: the taller one burns longer, and his powers take longer. Only the chosen one is lit. The
 * real slider lies under them, so the keyboard and a screen reader still work.
 * @param {HTMLElement} slider
 * @param {import('../castle.js').Dress} dress
 */
export function lightSpeed(slider, { material }) {
  const input = slider.querySelector('input');
  const out = Object.fromEntries(Object.entries(LIT).map(([part, color]) => [part, mix(color, material.raised, 0.6)])); // in the dark
  let lit = Number(input.value);
  let hop = null; // the flame on its way to another candle: { from, start }

  const draw = (pen, width, height, frame) => {
    const placeOf = (step) => ({ x: Math.round(blend(SIDE, width - SIDE, step / (SPEEDS.length - 1))), top: FLOOR - WAX[step] - 1 });
    const way = hop && partOf(performance.now() - hop.start, [0, HOP]);
    if (way === 1) hop = null;
    if (!hop) drawHalo(pen, placeOf(lit), frame);
    drawLedge(pen, width, material);
    WAX.forEach((tall, step) => drawCandle(pen, placeOf(step), tall, !hop && step === lit ? LIT : out, material));
    if (hop) drawSpark(pen, placeOf(hop.from), placeOf(lit), way);
    else drawFlame(pen, placeOf(lit), frame);
  };
  const scene = openScene({ host: slider, height: () => HEIGHT, fps: FPS, className: 'speed-candles', draw });

  const fly = () => {
    scene.paint();
    if (hop) requestAnimationFrame(fly);
  };
  const onInput = () => {
    hop = { from: lit, start: performance.now() };
    lit = Number(input.value);
    fly();
  };
  input.addEventListener('input', onInput);
  return () => {
    input.removeEventListener('input', onInput);
    hop = null;
    scene.end();
  };
}

function drawLedge(pen, width, { rim, raised, panel, dark }) {
  dab(pen, rim, 0, FLOOR, width);
  dab(pen, raised, 0, FLOOR + 1, width, 3);
  dab(pen, dark, 2, FLOOR + 4, width - 4);
  dab(pen, panel, 4, FLOOR + 5, width - 8, 2);
}

function drawCandle(pen, { x, top }, tall, { light, body, shade }, { rim, line, raised }) {
  dab(pen, rim, x - 6, FLOOR - 1, 12); // its dish
  dab(pen, line, x - 5, FLOOR, 10);
  dab(pen, body, x - 3, top, 6, tall);
  dab(pen, light, x - 3, top, 1, tall);
  dab(pen, light, x - 3, top, 6);
  dab(pen, shade, x + 1, top + 1, 2, tall - 1);
  if (tall > 8) dab(pen, body, x + 3, top + 1, 1, Math.round(tall * 0.35)); // wax that ran down
  if (tall > 14) dab(pen, body, x - 4, top + 1, 1, Math.round(tall * 0.2));
  dab(pen, raised, x - 1, top - 2, 1, 2); // the wick
}

function drawFlame(pen, { x, top }, frame) {
  const flame = FLAMES[frame % FLAMES.length];
  pen.drawImage(flame, x - 3, top - 1 - flame.height);
}

/** The flame while it jumps, in an arc. */
function drawSpark(pen, from, to, way) {
  const x = Math.round(blend(from.x, to.x, way));
  const y = Math.round(blend(from.top, to.top, way) - 3 - 10 * Math.sin(Math.PI * way));
  dab(pen, FLAME.body, x - 1, y, 2, 2);
  dab(pen, FLAME.edge, x - Math.sign(to.x - from.x) * 4, y + 1, 2);
}

/** The light around the flame, in dots. */
function drawHalo(pen, { x, top }, frame) {
  const far = HALO.far + (frame % 2);
  const y = top - 5;
  for (let below = -far; below <= far; below++) {
    for (let aside = -far; aside <= far; aside++) {
      const glow = 1 - Math.hypot(aside, below) / far;
      if (!hasDot(x + aside, y + below, glow * 0.9)) continue;
      dab(pen, hasDot(x + aside, y + below, glow - 0.45) ? HALO.inner : HALO.outer, x + aside, y + below);
    }
  }
}
