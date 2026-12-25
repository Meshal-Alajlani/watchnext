import { bricks } from '../../light/walls/bricks.js';
import { vault } from '../../rooms/vault.js';
import { FrontLife } from './FrontLife.js';
import { paintKeep } from './keep.js';
import { planFront } from './plan.js';
import { paintWall } from './wall.js';
import './front.css';

/**
 * The castle from the front, with Dracula on its wall before the moon. On "Tonight" and where you sign in, the card hangs
 * on a tower and he stands on top of it.
 * @type {import('../places.js').Place}
 */
export const front = {
  name: 'front',
  plan: planFront,
  paintFar: paintKeep,
  paintNear: paintWall,
  live: (company) => new FrontLife(company),
  between: vault,
  wall: bricks,
};
