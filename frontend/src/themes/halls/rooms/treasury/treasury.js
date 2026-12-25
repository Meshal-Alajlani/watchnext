import { savedTitles } from '../../../castle/places/cellar/savedTitles.js';
import { roomWith } from '../../hall/room.js';
import { paintChest } from './chest.js';
import { heapOf, paintHeap } from './heap.js';
import { liveWithGold } from './live.js';

/**
 * The treasury. In the old book, too, a heap of gold lies in a room of the castle. Here it grows with every saved title:
 * gold for a movie, silver for a TV show, and a red stone for an anime.
 */
export const treasury = roomWith({
  name: 'treasury',
  half: { wide: 66, narrow: 47 },
  plan: (hall) => {
    const { middle, wall, foot, half, isWide, lamps } = hall;
    const saved = savedTitles();
    const floor = Math.min(foot - 1, wall + 7);
    const heap = heapOf({ middle, floor, half, saved, most: isWide ? 34 : 29 });
    const chest = { x: middle, y: floor - 4 };
    return { ...hall, saved, heap, chest, lamps: [...lamps, { x: middle, y: wall - 22, reach: half * 1.5 }] };
  },
  furnish: (sheet, plan, light) => {
    paintChest(sheet, plan.chest, light);
    paintHeap(sheet, plan.heap);
  },
  live: liveWithGold,
});
