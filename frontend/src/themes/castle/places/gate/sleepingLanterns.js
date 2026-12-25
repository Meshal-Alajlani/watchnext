import { dab } from '../../../pixel/effect.js';
import { STONE } from '../../colors.js';
import { drawHalo } from '../../drawing/flame.js';
import { alongStrip } from '../../rooms/between.js';
import { drawLantern } from './lantern.js';

const PILLAR = 9;
const TOP = 11; // of a pillar
const LANTERN = 5; // how high its middle is

/**
 * Lanterns on the pillars of a fence. They take the fire from the visitor's candle, and keep it: so one can see where
 * somebody has been.
 * @param {{every: number, wall: number}} fence
 * @returns {import('../../rooms/sleepers.js').Sleepers}
 */
export const lanternsOn = ({ every, wall }) => ({
  places: (width) => {
    const lanterns = [];
    for (let x = every / 2 - (alongStrip(0, width) % every); x < width + PILLAR; x += every) lanterns.push({ x, y: TOP - LANTERN });
    return lanterns;
  },
  draw: (pen, { x, y, isAwake }) => {
    if (isAwake) drawHalo(pen, x, y, 14);
    drawPillar(pen, x, wall);
    drawLantern(pen, { x, y: TOP - 2, isBig: true }, isAwake, 1);
  },
  staysAwake: true,
});

function drawPillar(pen, x, wall) {
  const left = x - (PILLAR >> 1);
  dab(pen, STONE.wall, left, TOP, PILLAR, wall + 2 - TOP);
  dab(pen, STONE.brick, left, TOP, 1, wall + 2 - TOP);
  for (let y = TOP + 4; y < wall; y += 5) dab(pen, STONE.joint, left, y, PILLAR);
  dab(pen, STONE.rim, left - 1, TOP - 1, PILLAR + 2);
  dab(pen, STONE.joint, left - 1, TOP, PILLAR + 2);
}
