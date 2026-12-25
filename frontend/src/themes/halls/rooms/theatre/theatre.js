import { roomWith } from '../../hall/room.js';
import { liveInTheatre } from './live.js';
import { paintStage } from './stage.js';

/**
 * The shadow theatre: pictures that move, long before there was film. It plays how the Count came over the sea, in four scenes.
 */
export const theatre = roomWith({
  name: 'theatre',
  half: { wide: 66, narrow: 44 },
  plan: (hall) => {
    const { middle, top, wall, half, isWide, lamps } = hall;
    const curtain = isWide ? 14 : 8;
    const screen = { x: middle - half + curtain, y: top + 4, right: middle + half - curtain, bottom: wall - 5 };
    return { ...hall, curtain, screen, lamps: [...lamps, { x: middle, y: (screen.y + screen.bottom) >> 1, reach: half * 1.9 }] };
  },
  furnish: paintStage,
  live: liveInTheatre,
});
