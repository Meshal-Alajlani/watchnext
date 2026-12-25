import { wantsCalm } from '../../pixel/calm.js';
import { randomFrom } from '../../pixel/chance.js';
import { openScene } from '../../pixel/scene.js';
import { HANGING_BAT, hangingBats } from '../bat.js';
import { flyOff } from '../moves/bats.js';
import { VAULT } from './vault.js';

const WAKES_AT = 44; // how near the light has to be
const LEAVES_AT = 13;
const GONE_FOR = 14000; // milliseconds
const DREAMS_EVERY = 5200; // then one of them opens its eyes for a moment, also without a light
const SPARSE = 0.45; // so many of the arches have a bat

/**
 * The bats that sleep below a floor. When the light comes near they open their eyes, and when it's too near they leave.
 * @param {HTMLElement} row  of the page; the vault is above it
 * @param {import('../light/Visitor.js').Visitor} visitor
 */
export function hangBats(row, visitor) {
  const sprites = hangingBats();
  const seed = [...(row.ariaLabel ?? '')].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
  let bats = [];

  const draw = (pen, width) => {
    if (width !== bats.width) bats = Object.assign(placeBats(width, seed), { width });
    bats.filter((bat) => !bat.isAway).forEach((bat) => pen.drawImage(bat.isAwake ? sprites.awake : sprites.asleep, bat.x, bat.y));
  };
  const scene = openScene({ host: row, height: () => VAULT.height, draw, className: 'ct-vault' });

  const leave = (bat, corner) => {
    if (wantsCalm()) return;
    bat.isAway = true;
    flyOff({ x: corner.x + bat.x, y: corner.y + bat.y });
    setTimeout(() => {
      Object.assign(bat, { isAway: false, isAwake: false });
      scene.paint();
    }, GONE_FOR);
  };
  const onLight = (place) => {
    const { left, top, bottom } = scene.canvas.getBoundingClientRect();
    if (bottom < -80 || top > window.innerHeight + 80) return;
    const corner = { x: Math.round(left / 2), y: Math.round(top / 2) };
    let hasChanged = false;
    for (const bat of bats.filter((one) => !one.isAway)) {
      const distance = place ? Math.hypot(corner.x + bat.x + 4 - place.x, corner.y + bat.y + 5 - place.y) : Infinity;
      const isAwake = distance < WAKES_AT;
      if (distance < LEAVES_AT) leave(bat, corner);
      hasChanged ||= isAwake !== bat.isAwake || bat.isAway;
      bat.isAwake = isAwake;
    }
    if (hasChanged) scene.paint();
  };
  const dream = () => {
    const bat = bats[Math.floor(Math.random() * bats.length)];
    if (!bat || bat.isAwake || document.hidden || wantsCalm()) return;
    bat.isAwake = true;
    scene.paint();
    setTimeout(() => {
      bat.isAwake = false;
      scene.paint();
    }, 1500);
  };

  const stop = visitor.follow(onLight);
  const dreams = setInterval(dream, DREAMS_EVERY);
  return () => {
    stop();
    clearInterval(dreams);
    scene.end();
  };
}

/** In the middle of some arches. The arches start from the middle of the page, like the picture of the vault. */
function placeBats(width, seed) {
  const random = randomFrom(seed);
  const bats = [];
  const first = (width / 2 + VAULT.width / 2) % VAULT.arch;
  for (let x = first - VAULT.arch / 2; x < width; x += VAULT.arch) {
    if (random() > SPARSE || x < 8) continue;
    bats.push({ x: Math.round(x) - (HANGING_BAT.width >> 1), y: VAULT.ceiling - 2, isAwake: false, isAway: false });
  }
  return bats;
}
