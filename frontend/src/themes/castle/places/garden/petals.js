import { randomFrom } from '../../../pixel/chance.js';
import { dab, playEffect } from '../../../pixel/effect.js';
import { BLOOD } from '../../colors.js';

const LASTS = 1900; // milliseconds
const FLIES = 26; // frames, each petal
const FPS = 18;
const COLORS = [BLOOD.bright, BLOOD.body, BLOOD.bright];

/** The wind takes some petals from these places. @param {{x: number, y: number}[]} places  in the window, in our pixels */
export function blowPetals(places) {
  const random = randomFrom(places.length * 7 + 2);
  const petals = places.flatMap(({ x, y }) =>
    Array.from({ length: 3 }, (_, i) => ({ x, y, color: COLORS[i], speed: 1.4 + random() * 2.4, rises: 1.6 + random() * 2, wave: random() * 6, leavesAt: random() * 8 })),
  );
  const draw = (pen, frame) => {
    for (const { x, y, color, speed, rises, wave, leavesAt } of petals) {
      const flown = frame - leavesAt;
      if (flown < 0 || flown > FLIES) continue;
      const atX = Math.round(x - flown * speed + Math.sin(flown / 3 + wave) * 2);
      const atY = Math.round(y - flown * rises + (flown * flown) / 13);
      const isFlat = ((frame >> 1) + Math.floor(wave)) & 1; // it turns in the air
      dab(pen, color, atX, atY, isFlat ? 3 : 2, isFlat ? 1 : 2);
    }
  };
  playEffect(LASTS, draw, { fps: FPS });
}
