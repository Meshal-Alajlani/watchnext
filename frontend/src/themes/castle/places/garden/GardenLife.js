import { inWindow } from '../../scene/inWindow.js';
import { mistOver } from '../../scene/mist.js';
import { passingBats } from '../../scene/passingBats.js';
import { blowPetals } from './petals.js';
import { drawPond } from './pond.js';

const MOST = 12; // roses that lose petals at once

/** The water, and the roses: they open with what the user likes, and lose a few petals when they're touched. */
export class GardenLife {
  #drawMist = mistOver();
  #drawBats = passingBats();
  #stopFollowing;

  /** @param {import('../places.js').Company} company */
  constructor({ tally, repaint }) {
    this.#stopFollowing = tally.follow(repaint);
  }

  draw(pen, plan, frame) {
    this.#drawBats(pen, plan, frame);
    this.#drawMist(pen, plan, frame);
    drawPond(pen, plan, frame);
  }

  touchables({ hedgeFrom, width, wall, tree }) {
    return [
      { x: hedgeFrom, y: wall - 18, right: width, bottom: wall + 6 },
      { x: tree.x - 12, y: tree.y - 45, right: tree.x + 12, bottom: tree.y },
    ];
  }

  touch({ roses, open }) {
    blowPetals(roses.slice(0, Math.max(1, open)).slice(-MOST).map(({ x, y }) => inWindow({ x, y, right: x, bottom: y })));
  }

  end() {
    this.#stopFollowing();
  }
}
