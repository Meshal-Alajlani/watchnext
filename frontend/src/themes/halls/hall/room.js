import { lightOf } from '../../castle/drawing/light.js';
import { panels } from '../../castle/light/walls/panels.js';
import { hasDot } from '../../pixel/chance.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { liveIn } from './live.js';
import { planHall } from './plan.js';
import { sconces } from './sconces.js';
import { paintHall } from './walls.js';

const nothing = () => new PixelSheet(1, 1);

/**
 * A room inside the castle. The hall around it is always there: the room only brings what stands in it.
 * @param {object} room
 * @param {string} room.name
 * @param {{wide: number, narrow: number}} room.half  how much its own thing needs to each side of its middle
 * @param {number} [room.heart]  how much of that must never touch the words, however small the window is
 * @param {(hall: import('./plan.js').HallPlan, company: import('../../castle/places/places.js').Company) => import('./plan.js').HallPlan} room.plan
 * @param {(sheet: PixelSheet, plan: import('./plan.js').HallPlan, light: (x: number, y: number) => number) => void} room.furnish
 * @param {(company: import('../../castle/places/places.js').Company) => object} room.live  see liveIn
 * @returns {import('../../castle/places/places.js').Place}
 */
export const roomWith = ({ name, half, heart, plan, furnish, live }) => ({
  plan: (page, company) => plan(planHall(page, { name, half, heart }), company),
  paintSky: nothing, // there is none
  paintFar: (room) => {
    const sheet = new PixelSheet(room.width, room.foot);
    const lamps = lightOf(room.lamps);
    const light = (x, y) => (isBehind(room.words, x, y) ? 0 : lamps(x, y));
    paintHall(sheet, room, light);
    furnish(sheet, room, light);
    return sheet;
  },
  paintNear: nothing,
  live: (company) => liveIn(company, live(company)),
  between: sconces,
  wall: panels,
});

const EDGE = 16; // over so many pixels it gets lighter again

/** Words need the dark: behind them no candle shines, and around them only a part of its light is there. */
const isBehind = (words, x, y) =>
  words.some((area) => {
    const far = Math.hypot(Math.max(area.x - x, x - area.right, 0), Math.max(area.y - y, y - area.bottom, 0));
    return far < EDGE && hasDot(x, y, 1.1 - (far - 2) / EDGE);
  });
