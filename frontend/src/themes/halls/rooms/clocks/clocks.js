import { roomWith } from '../../hall/room.js';
import { paintBody, paintFace } from './face.js';
import { liveWithClocks } from './live.js';
import { planClocks } from './plan.js';

/** The gallery of clocks. The great one shows the time, and each of the others runs for a show the user is in the middle of. */
export const clocks = roomWith({
  name: 'clocks',
  half: { wide: 34, narrow: 47 },
  plan: planClocks,
  furnish: (sheet, { great, small }, light) => {
    paintBody(sheet, great, light);
    for (const clock of [great, ...small]) paintFace(sheet, clock, light);
  },
  live: liveWithClocks,
});
