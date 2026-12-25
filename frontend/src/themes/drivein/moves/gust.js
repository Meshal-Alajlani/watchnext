import { randomFrom } from '../../pixel/chance.js';
import { dab, placeOf, playEffect } from '../../pixel/effect.js';

const STREAKS = [{ part: 0.2, length: 18 }, { part: 0.48, length: 28 }, { part: 0.76, length: 14 }];

/** Like: a gust of wind goes over the poster in 4 steps, with a few leaves. Backwards when it's undone. */
export function blowGust(rect, palette, { isBackwards = false } = {}) {
  const area = placeOf(rect);
  const leaves = scatterLeaves(area);
  const across = (part) => {
    const way = part * (area.width + 24);
    return Math.round(isBackwards ? area.x + area.width + 10 - way : area.x - 12 + way);
  };
  const draw = (pen, frame) => {
    const passed = (frame + 1) / 4;
    STREAKS.forEach(({ part, length }, i) => {
      const x = across(Math.min(1, passed + i * 0.06));
      const y = Math.round(area.y + area.height * part + Math.sin(frame + i) * 2);
      drawStreak(pen, x, y, length, isBackwards, palette.leaf);
    });
    leaves.forEach((leaf) => {
      const x = across(Math.min(1.05, passed - leaf.late * 0.35 + 0.08));
      const y = Math.round(leaf.y + Math.sin(frame * 1.6 + leaf.wave) * 4);
      drawLeaf(pen, x, y, leaf.color, frame % 2 === 1, palette.leaf);
    });
  };
  playEffect(230, draw, { fps: 17.5 });
}

function scatterLeaves(area) {
  const random = randomFrom(5 + area.x);
  return Array.from({ length: 8 }, (_, i) => ({
    y: area.y + area.height * (0.08 + (i / 8) * 0.8) + random() * 6,
    late: random() * 0.5,
    wave: random() * 6,
    color: i % 3,
  }));
}

function drawStreak(pen, x, y, length, isBackwards, [bright, soft]) {
  dab(pen, soft, isBackwards ? x : x - length, y, length);
  dab(pen, soft, isBackwards ? x + 6 : x - length - 7, y, 4);
  dab(pen, bright, isBackwards ? x : x - 8, y, 8);
}

/** A leaf turns over with every step. */
function drawLeaf(pen, x, y, color, isTurned, colors) {
  dab(pen, colors[color], x, y, 4, 2);
  dab(pen, colors[color], x + (isTurned ? 2 : -1), y + (isTurned ? -1 : 2), 3);
  dab(pen, colors[(color + 1) % 3], x + (isTurned ? 0 : 2), y + 1, 2);
}
