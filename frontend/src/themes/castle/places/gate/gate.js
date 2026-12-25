import { GateLife } from './GateLife.js';
import { paintFence } from './fence.js';
import { paintHill } from './hill.js';
import { planGate } from './plan.js';

/**
 * Outside, at the gate in the iron fence, with the castle up on its hill. A lantern burns for every show the user is in
 * the middle of: first those at the gate, then the ones along the way up.
 * @type {import('../places.js').Place}
 */
export const gate = {
  plan: planGate,
  paintFar: paintHill,
  paintNear: paintFence,
  live: (company) => new GateLife(company),
};
