import { countAsBats } from '../../castle/moves/bats.js';
import { inWindow } from '../../castle/scene/inWindow.js';
import { CLOAK_SIZE, cloakStand } from './cloak.js';
import { drawFlames } from './flames.js';
import { Moment } from './Moment.js';

const WORN = 5000; // milliseconds somebody is away with the cloak
const nobody = () => {};

/**
 * What moves in every room: its flames, and the cloak that somebody takes when it's touched. The room adds its own.
 * @param {import('../../castle/places/places.js').Company} company
 * @param {object} own
 * @param {(pen: CanvasRenderingContext2D, plan: import('./plan.js').HallPlan, frame: number) => void} own.draw
 * @param {(plan: import('./plan.js').HallPlan) => import('../../pixel/page.js').Area[]} [own.touchables]
 * @param {(plan: import('./plan.js').HallPlan, which: number) => void} [own.touch]
 * @param {(() => void)[]} [own.ends]  how to end what the room listens to
 * @returns {import('../../castle/places/places.js').Life}
 */
export function liveIn(company, { draw, touchables = () => [], touch = nobody, ends = [] }) {
  const drawStand = cloakStand();
  const isWorn = new Moment(WORN, company.redraw);

  const takeCloak = (cloak) => {
    if (isWorn.isOn) return;
    const { x, y } = inWindow({ x: cloak.x - (CLOAK_SIZE.width >> 1), y: cloak.y - CLOAK_SIZE.height, right: 0, bottom: 0 });
    countAsBats({ x, y, ...CLOAK_SIZE }, true);
    isWorn.start();
  };
  return {
    draw: (pen, plan, frame) => {
      drawFlames(pen, plan.candles, frame);
      if (plan.cloak) drawStand(pen, plan.cloak, isWorn.isOn);
      draw(pen, plan, frame);
    },
    touchables: (plan) => [...touchables(plan), ...(plan.cloak ? [areaOf(plan.cloak)] : [])],
    touch: (plan, which) => (which < touchables(plan).length ? touch(plan, which) : takeCloak(plan.cloak)),
    end: () => {
      isWorn.end();
      ends.forEach((end) => end());
    },
  };
}

const areaOf = ({ x, y }) => ({ x: x - (CLOAK_SIZE.width >> 1), y: y - CLOAK_SIZE.height, right: x + (CLOAK_SIZE.width >> 1), bottom: y });
