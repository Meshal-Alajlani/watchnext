import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { lightOf } from '../../drawing/light.js';
import { paintStones } from '../../drawing/stones.js';
import { bottles } from '../../light/walls/bottles.js';
import { vault } from '../../rooms/vault.js';
import { paintBarrel } from './barrel.js';
import { CellarLife } from './CellarLife.js';
import { planCellar } from './plan.js';
import { paintRack } from './rack.js';
import { paintGrate, paintVault } from './vault.js';

/**
 * Down below, where good things wait. There is a bottle for every title on the watchlist, in the color of its kind.
 * @type {import('../places.js').Place}
 */
export const cellar = {
  plan: planCellar,
  paintFar: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    const light = lightOf(plan.lamps);
    paintVault(sheet, plan, light);
    paintGrate(sheet, plan.window, light);
    plan.barrels.forEach((barrel) => paintBarrel(sheet, barrel, light));
    paintRack(sheet, plan, light);
    return sheet;
  },
  paintNear: (plan) => {
    const { width, foot, wall } = plan;
    const sheet = new PixelSheet(width, foot);
    paintStones(sheet, { x: 0, y: wall, width, height: foot - wall }, { light: lightOf(plan.lamps), stone: { width: 23, height: 4 }, foot });
    return sheet;
  },
  live: (company) => new CellarLife(company),
  between: vault,
  wall: bottles,
};
