import { hasDot, randomFrom } from '../../pixel/chance.js';
import { dab, placeOf, playEffect } from '../../pixel/effect.js';
import { BEAM, DARK } from '../colors.js';

const FPS = 15;
const FRAMES = 4;
const DUST = 7;
/** How many dots of light there are, frame by frame: near the corner that the light comes from, in the middle, and beyond. */
const LIGHT = [[0.62, 0.25, 0], [0.75, 0.5, 0.25], [0.5, 0.25, 0.12], [0.25, 0.12, 0]];

/** Liked: the beam of the projector falls on the poster from its upper right corner, and one sees the dust in it. */
export function putInBeam(from) {
  const area = placeOf(from);
  const random = randomFrom(area.x + area.y + 7);
  const dust = Array.from({ length: DUST }, () => ({ x: random(), y: random(), speed: 5 + random() * 5 }));
  playEffect((FRAMES * 1000) / FPS, (pen, frame) => {
    drawLight(pen, area, LIGHT[Math.min(frame, FRAMES - 1)], frame ? BEAM.core : BEAM.body);
    for (const speck of dust) drawSpeck(pen, area, speck, frame);
  }, { fps: FPS });
}

function drawLight(pen, { x, y, width, height }, amounts, color) {
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const away = (width - i) / width + j / height; // from the corner: 0 to 2
      if (hasDot(x + i, y + j, amounts[away < 0.6 ? 0 : away < 1.2 ? 1 : 2])) dab(pen, color, x + i, y + j);
    }
  }
}

/** It goes up, like dust does in warm air. */
function drawSpeck(pen, area, speck, frame) {
  const x = Math.round(area.x + speck.x * area.width);
  const y = Math.round(area.y + area.height * (0.35 + speck.y * 0.6) - frame * speck.speed);
  dab(pen, DARK, x - 1, y - 1, 4, 4);
  dab(pen, BEAM.core, x, y, 2, 2);
}
