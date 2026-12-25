import { wantsCalm } from '../../pixel/calm.js';
import { loadArt } from './art/art.js';
import { shadowsOf } from './art/shadowsOf.js';
import { Heartbeat } from './Heartbeat.js';
import { summon, summonShadow } from './summon.js';

/**
 * Whoever was invited into a room of the castle.
 * @typedef {object} Guest
 * @property {(pen: CanvasRenderingContext2D, feet: import('./size.js').Feet) => void} draw
 * @property {(event: string) => void} tell  one of events.js
 * @property {() => void} end
 *
 * @typedef {{isSeen: () => boolean, redraw: () => void}} Stage
 */

/** Dracula himself. @param {Stage} stage  @returns {Guest} */
export const inviteDracula = (stage) => invite(stage, summon);

/** Only his shadow. It has a life of its own. @param {Stage} stage  @returns {Guest} */
export const inviteHisShadow = (stage) => invite(stage, (art, how) => summonShadow(shadowsOf(art), how));

/** He comes as soon as his pictures are there. Without them the room is empty, and everything else in it goes on. */
function invite(stage, come) {
  let appearance = null;
  let heartbeat = null;
  let isOver = false;

  const comeIn = (art) => {
    if (isOver) return;
    appearance = come(art, { isCalm: wantsCalm() });
    heartbeat = new Heartbeat(appearance, stage);
    stage.redraw();
  };
  loadArt().then(comeIn, () => {});

  return {
    draw: (pen, { x, y }) => appearance?.draw(pen, x, y),
    tell: (event) => heartbeat?.tell(event),
    end: () => {
      isOver = true;
      heartbeat?.end();
    },
  };
}
