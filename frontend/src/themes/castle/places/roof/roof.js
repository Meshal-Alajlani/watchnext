import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { slates } from '../../light/walls/slates.js';
import { paintMountains } from './mountains.js';
import { planRoof } from './plan.js';
import { RoofLife } from './RoofLife.js';
import { rooftops } from './rooftops.js';
import { paintSlates } from './slopes.js';
import { paintTowers } from './towers.js';
import { paintTree } from './tree.js';

/**
 * Up on the roof, high above the mist, with a gargoyle for company. In the towers around, a window is lit for every anime
 * the user likes.
 * @type {import('../places.js').Place}
 */
export const roof = {
  plan: planRoof,
  paintFar: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintMountains(sheet, plan);
    paintTree(sheet, plan);
    paintTowers(sheet, plan);
    return sheet;
  },
  paintNear: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintSlates(sheet, plan);
    return sheet;
  },
  live: (company) => new RoofLife(company),
  between: rooftops,
  wall: slates,
};
