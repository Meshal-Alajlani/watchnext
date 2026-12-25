import { CountLife } from './CountLife.js';
import { paintCloak } from './cloak.js';
import { paintKeep } from './keep.js';
import { planFront } from './plan.js';
import { paintWall } from './wall.js';

/**
 * The castle from the front, with the Count on the battlement. On "Tonight" and where you sign in, he holds the card.
 * @type {import('../places.js').Place}
 */
export const front = {
  plan: planFront,
  paintFar: paintKeep,
  paintNear: (plan) => {
    const wall = paintWall(plan);
    if (plan.board) paintCloak(wall, plan);
    return wall;
  },
  live: (company) => new CountLife(company),
};
