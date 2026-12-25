import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { paintFarCastle } from '../../drawing/farCastle.js';
import { GardenLife } from './GardenLife.js';
import { paintHedge } from './hedge.js';
import { paintLawn } from './lawn.js';
import { planGarden } from './plan.js';
import { paintRoses } from './roses.js';
import { paintTree } from './tree.js';

/**
 * Behind the castle: a bare tree, a pond with the moon in it, and roses. One is open for every anime the user likes.
 * @type {import('../places.js').Place}
 */
export const garden = {
  plan: planGarden,
  paintFar: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintFarCastle(sheet, plan.castle, plan.moon);
    paintTree(sheet, plan);
    return sheet;
  },
  paintNear: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintHedge(sheet, plan);
    paintRoses(sheet, plan);
    paintLawn(sheet, plan);
    return sheet;
  },
  live: (company) => new GardenLife(company),
};
