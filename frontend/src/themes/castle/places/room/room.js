import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { panels } from '../../light/walls/panels.js';
import { hallway } from './hallway.js';
import { paintHearth } from './hearth.js';
import { planRoom } from './plan.js';
import { RoomLife } from './RoomLife.js';
import { paintWalls } from './walls.js';
import './room.css';

/**
 * Dracula's own room: he stands on his carpet before the high window, and the moon is behind him between velvet curtains.
 * @type {import('../places.js').Place}
 */
export const room = {
  name: 'room',
  plan: planRoom,
  paintFar: (plan) => {
    const sheet = new PixelSheet(plan.width, plan.foot);
    paintWalls(sheet, plan);
    if (plan.hearth) paintHearth(sheet, plan.hearth);
    return sheet;
  },
  /** Nothing stands before the floor, and the light on it moves, so RoomLife draws it. */
  paintNear: (plan) => new PixelSheet(plan.width, plan.foot),
  live: (company) => new RoomLife(company),
  between: hallway,
  wall: panels,
};
