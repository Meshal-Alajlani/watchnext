import { roomWith } from '../../hall/room.js';
import { liveWithPortraits } from './live.js';
import { paintPortrait } from './portrait.js';
import { areTurned } from './turned.js';

const GREAT = { wide: { across: 21, high: 50 }, narrow: { across: 16, high: 36 } };
const SMALL = { across: 11, high: 21 };
const MOST = 5;

/**
 * The portraits of the family. They look after whoever goes by with a light. On the page of what was "not for me", they
 * hang with their faces to the wall.
 */
export const portraits = roomWith({
  name: 'portraits',
  half: { wide: 34, narrow: 28 },
  plan: (hall) => {
    const { middle, top, wall, isWide, freeBays, lamps } = hall;
    const { across, high } = isWide ? GREAT.wide : GREAT.narrow;
    const y = Math.max(top + 4, wall - high - (isWide ? 13 : 5));
    const great = { x: middle, y, across, high: Math.min(high, wall - 13 - y + (isWide ? 0 : 8)), who: 0 };
    const small = freeBays.slice(0, MOST).map((x, i) => ({ x, y: wall - 42, ...SMALL, who: 1 + (i % 4) }));
    return { ...hall, isTurned: areTurned(), pictures: [great, ...small], lamps: [...lamps, { x: middle, y: y + 8, reach: isWide ? 78 : 58 }] };
  },
  furnish: (sheet, { pictures, isTurned }, light) => pictures.forEach((picture) => paintPortrait(sheet, picture, isTurned, light)),
  live: liveWithPortraits,
});
