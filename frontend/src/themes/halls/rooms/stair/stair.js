import { DRACULA } from '../../../castle/dracula/size.js';
import { roomWith } from '../../hall/room.js';
import { paintMirror } from './mirror.js';
import { HALF, planStair } from './plan.js';
import { liveOnStair } from './live.js';
import { paintRails, paintSteps } from './steps.js';
import './stair.css';

/** The great stair behind the door: a candle on its rail for each show the user is in the middle of, and a mirror at its top. */
export const stair = roomWith({
  name: 'stair',
  half: HALF,
  heart: DRACULA.left + 4,
  plan: planStair,
  furnish: (sheet, plan, light) => {
    paintMirror(sheet, plan, light);
    paintSteps(sheet, plan, light);
    paintRails(sheet, plan, light);
  },
  live: liveOnStair,
});
