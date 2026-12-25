import { wantsCalm } from '../../pixel/calm.js';
import { randomFrom } from '../../pixel/chance.js';
import { openScene } from '../../pixel/scene.js';
import { STRIP } from './between.js';

const WAKES_AT = 44; // how near the light has to be
const LEAVES_AT = 13;
const GONE_FOR = 14000; // milliseconds
const DREAMS_EVERY = 5200; // then one of them wakes for a moment, also without a light
const DREAM_LASTS = 1500;

/**
 * @typedef {{x: number, y: number, side: -1|1, isAwake: boolean, isAway: boolean}} Sleeper  x, y: its middle, in the strip.
 *   side: where the light was last, -1 is left
 */
/**
 * What sleeps between two rows until the light comes.
 * @typedef {object} Sleepers
 * @property {(width: number, random: () => number) => {x: number, y: number, side?: -1|1}[]} places
 * @property {(pen: CanvasRenderingContext2D, sleeper: Sleeper) => void} draw
 * @property {(from: {x: number, y: number}) => void} [leave]  when the light is too near. Without this it stays
 * @property {boolean} [staysAwake]  once the light was there
 */

/**
 * Lets them sleep above a row of the page. When the light comes near they wake, and when it's too near they leave.
 * @param {HTMLElement} row
 * @param {import('../light/Visitor.js').Visitor} visitor
 * @param {Sleepers} sleepers
 */
export function settleAbove(row, visitor, { places, draw, leave, staysAwake = false }) {
  const seed = [...(row.ariaLabel ?? '')].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) >>> 0;
  let settled = [];
  let settledFor = 0; // the width of the page then

  const paint = (pen, width) => {
    if (width !== settledFor) settled = places(width, randomFrom(seed)).map((place) => ({ side: 1, ...place, isAwake: false, isAway: false }));
    settledFor = width;
    settled.forEach((sleeper) => draw(pen, sleeper));
  };
  const scene = openScene({ host: row, height: () => STRIP.height, draw: paint, className: 'ct-between' });

  const leaveFrom = (sleeper, corner) => {
    if (!leave || wantsCalm()) return;
    sleeper.isAway = true;
    leave({ x: corner.x + sleeper.x, y: corner.y + sleeper.y });
    setTimeout(() => {
      Object.assign(sleeper, { isAway: false, isAwake: false });
      scene.paint();
    }, GONE_FOR);
  };
  const onLight = (place) => {
    const { left, top, bottom } = scene.canvas.getBoundingClientRect();
    if (bottom < -80 || top > window.innerHeight + 80) return;
    const corner = { x: Math.round(left / 2), y: Math.round(top / 2) };
    let hasChanged = false;
    for (const sleeper of settled.filter((one) => !one.isAway)) {
      const distance = place ? Math.hypot(corner.x + sleeper.x - place.x, corner.y + sleeper.y - place.y) : Infinity;
      const isAwake = distance < WAKES_AT || (staysAwake && sleeper.isAwake);
      if (distance < LEAVES_AT) leaveFrom(sleeper, corner);
      const side = distance < WAKES_AT ? (place.x < corner.x + sleeper.x ? -1 : 1) : sleeper.side;
      hasChanged ||= isAwake !== sleeper.isAwake || side !== sleeper.side || sleeper.isAway;
      Object.assign(sleeper, { isAwake, side });
    }
    if (hasChanged) scene.paint();
  };
  const dream = () => {
    const sleeper = settled[Math.floor(Math.random() * settled.length)];
    if (!sleeper || sleeper.isAwake || sleeper.isAway || document.hidden || wantsCalm()) return;
    sleeper.isAwake = true;
    scene.paint();
    setTimeout(() => {
      sleeper.isAwake = false;
      scene.paint();
    }, DREAM_LASTS);
  };

  const stop = visitor.follow(onLight);
  const dreams = setInterval(dream, DREAMS_EVERY);
  return () => {
    stop();
    clearInterval(dreams);
    scene.end();
  };
}
