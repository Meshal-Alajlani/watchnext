import { wantsCalm } from '../../pixel/calm.js';
import { randomFrom } from '../../pixel/chance.js';
import { briefly, placeOf, playEffect } from '../../pixel/effect.js';
import { smallPosterOf } from '../../pixel/smallPoster.js';

const BLOCK = 4;
const HIDDEN_FOR = 640; // milliseconds; by then the card has left the page

/** Not for me: the poster breaks into blocks and the wind takes them, those at the right first. */
export function blowAway(picture) {
  const area = placeOf(picture.getBoundingClientRect());
  const poster = wantsCalm() ? null : smallPosterOf(picture, area);
  if (!poster) return;
  const blocks = breakIntoBlocks(area);
  briefly(picture, 'pixel-gone', HIDDEN_FOR);

  const draw = (pen, frame) => {
    for (const { x, y, leavesAt, weight } of blocks) {
      const flying = Math.max(0, frame + 1 - leavesAt);
      if (flying > 1.6 + weight * 1.6) continue; // it's gone
      const away = Math.round(flying * flying * (5 + weight * 9) + flying * 6);
      const up = Math.round(flying * (weight * 9 - 2));
      const size = flying > 1.5 ? BLOCK / 2 : BLOCK;
      pen.drawImage(poster, x, y, BLOCK, BLOCK, area.x + x + away, area.y + y - up, size, size);
    }
  };
  playEffect(235, draw, { fps: 17 });
}

function breakIntoBlocks({ x: seed, width, height }) {
  const random = randomFrom(seed + 11);
  const blocks = [];
  for (let y = 0; y < height; y += BLOCK) {
    for (let x = 0; x < width; x += BLOCK) {
      blocks.push({ x, y, leavesAt: (1 - x / width) * 2.1 + random() * 1.3, weight: random() });
    }
  }
  return blocks;
}
