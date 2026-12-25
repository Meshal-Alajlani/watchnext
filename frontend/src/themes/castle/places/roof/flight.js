import { playEffect } from '../../../pixel/effect.js';
import { FLYING, flyingGargoyle } from './gargoyle.js';

const FPS = 18;
const LASTS = 1900; // milliseconds
const FRAMES = Math.floor((LASTS * FPS) / 1000);

/** It drops from the roof, opens its wings and flies away over the towers. @param {{x: number, y: number}} from  its middle, in the window */
export const flyAway = (from) => playFlight(from, (frame) => frame);

/** Returns how many milliseconds it takes. */
export function flyBack(to) {
  playFlight(to, (frame) => FRAMES - 1 - frame);
  return LASTS;
}

function playFlight({ x, y }, timeAt) {
  const wings = flyingGargoyle('#0c070f');
  const inTheSky = flyingGargoyle('#2a1a33'); // where the moon isn't behind it any more
  const draw = (pen, frame) => {
    const time = Math.max(0, timeAt(frame));
    const [across, up] = [-time * (1.4 + time * 0.13), time * 0.2 - time * time * 0.075];
    const beats = ((frame >> 2) & 1) === 0 ? 0 : 1;
    pen.drawImage((time < 7 ? wings : inTheSky)[beats], Math.round(x + across - FLYING.width / 2), Math.round(y + up - FLYING.height / 2 + beats));
  };
  playEffect(LASTS, draw, { fps: FPS });
}
