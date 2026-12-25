import { effortOfSearch } from '../../../castle/places/library/searching.js';
import { roomWith } from '../../hall/room.js';
import { paintCabinet } from './cabinet.js';
import { liveWithGlobe } from './live.js';
import { paintStand } from './stand.js';

const RADIUS = { wide: 30, narrow: 24 };
const REACH = [66, 84, 104]; // of the lamp behind the globe. It gets brighter while somebody searches

/** The map room: a wall of drawers, and a globe that turns while the user searches. */
export const maps = roomWith({
  name: 'maps',
  half: { wide: 44, narrow: 36 },
  plan: (hall) => {
    const { middle, wall, isWide, lamps } = hall;
    const radius = isWide ? RADIUS.wide : RADIUS.narrow;
    const effort = effortOfSearch();
    const globe = { x: middle, y: wall - 13 - radius, radius };
    return { ...hall, effort, globe, lamps: [...lamps, { x: middle - radius, y: globe.y - 8, reach: REACH[effort] * (isWide ? 1.2 : 1) }] };
  },
  furnish: (sheet, plan, light) => {
    paintCabinet(sheet, plan, light);
    paintStand(sheet, plan, light);
  },
  live: liveWithGlobe,
});
