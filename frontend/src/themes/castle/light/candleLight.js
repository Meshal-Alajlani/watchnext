import { wantsCalm } from '../../pixel/calm.js';
import { hasDot } from '../../pixel/chance.js';
import { fitCanvas } from '../../pixel/PixelSheet.js';

const REACH = 62; // of the light, in our pixels
const SIZE = REACH * 2;
const RINGS = [20, 38, REACH]; // bright, dim, barely
const DARK = RINGS.length; // beyond the last ring
const FLICKERS = 160; // milliseconds
const FLICKER = [0, 0, 1, 0, -1, 0, 2, 0, 0, -1];

const RED_GREEN_BLUE = (74 << 16) | (150 << 8) | 255; // the light of a flame
const SIGN = (120 << 16) | (170 << 8) | 235; // of what is hidden there
const STRENGTH = { stone: [36, 22, 10], edge: [58, 34, 15], joint: [10, 6, 2], sign: [104, 56, 20] }; // of 255, ring by ring

/**
 * The candle in the visitor's hand: around it the dark walls can be seen, and what is hidden there.
 * @param {HTMLElement} shell  the frame of the app: only inside of it, the light lies over the floors of the rows
 * @param {import('./Visitor.js').Visitor} visitor
 * @param {() => import('./walls/hidden.js').Wall} wallHere  what is behind the page
 */
export function carryLight(shell, visitor, wallHere) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-scene ct-light';
  canvas.setAttribute('aria-hidden', 'true');
  fitCanvas(canvas, SIZE, SIZE);
  shell.append(canvas);
  const pen = canvas.getContext('2d');
  const picture = pen.createImageData(SIZE, SIZE);
  const pixels = new Uint32Array(picture.data.buffer);
  let flicker = 0;
  let timer = 0;

  const paint = () => {
    const { place } = visitor;
    canvas.hidden = !place;
    if (!place) return;
    const corner = { x: place.x - REACH, y: place.y - REACH };
    const scrolled = Math.round(window.scrollY / 2);
    const outside = (document.querySelector('.pixel-backdrop')?.clientHeight ?? 0) / 2; // there the light meets no wall
    const wall = wallHere();
    const rings = ringsAt(FLICKER[flicker % FLICKER.length]);
    for (let i = 0; i < rings.length; i++) {
      const wallY = corner.y + scrolled + Math.floor(i / SIZE);
      pixels[i] = rings[i] === DARK || wallY < outside ? 0 : lightOn(wall(corner.x + (i % SIZE), wallY), rings[i]);
    }
    pen.putImageData(picture, 0, 0);
    canvas.style.transform = `translate(${corner.x * 2}px, ${corner.y * 2}px)`;
  };
  const burn = () => {
    clearInterval(timer);
    timer = 0;
    if (!visitor.place || document.hidden || wantsCalm()) return;
    timer = setInterval(() => {
      flicker++;
      if (FLICKER[flicker % FLICKER.length] !== FLICKER[(flicker - 1) % FLICKER.length]) paint();
    }, FLICKERS);
  };

  const stop = visitor.follow((place) => {
    paint();
    if (Boolean(place) !== Boolean(timer)) burn();
  });
  document.addEventListener('visibilitychange', burn);
  paint();
  return () => {
    stop();
    clearInterval(timer);
    document.removeEventListener('visibilitychange', burn);
    canvas.remove();
  };
}

const drawnRings = new Map(); // flicker => the ring of every pixel. It's the same wherever the candle is, so it's worked out once.

function ringsAt(flicker) {
  if (!drawnRings.has(flicker)) {
    const ringOf = (_, i) => {
      const [x, y] = [i % SIZE, Math.floor(i / SIZE)];
      const distance = Math.hypot(x - REACH, y - REACH) + (hasDot(x, y, 0.5) ? 3 : 0) - flicker;
      const ring = RINGS.findIndex((far) => distance < far);
      return ring < 0 ? DARK : ring;
    };
    drawnRings.set(flicker, Uint8Array.from({ length: SIZE * SIZE }, ringOf));
  }
  return drawnRings.get(flicker);
}

/** The light on one pixel of the wall, as a see-through color. @param {import('./walls/hidden.js').Part} part */
const lightOn = (part, ring) => ((STRENGTH[part][ring] << 24) | (part === 'sign' ? SIGN : RED_GREEN_BLUE)) >>> 0;
