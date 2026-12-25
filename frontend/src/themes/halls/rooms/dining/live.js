import { countSprite, drawNearCount, NEAR_COUNT } from '../../hall/count.js';
import { drawFlames } from '../../hall/flames.js';
import { Moment } from '../../hall/Moment.js';

const BLINKS_EVERY = 23; // frames
const DARK = 1500; // milliseconds after somebody touched the candles

/** He looks at the visitor over the card. Whoever touches the candles sees them go out, and only his eyes are left. */
export function liveAtTable({ visitor, hours, redraw, repaint }) {
  const sprite = countSprite();
  const out = new Moment(DARK, redraw);
  let middle = 0;
  let look = 0;
  const followLight = () => {
    const to = visitor.place ? visitor.place.x - middle : 0;
    const now = Math.abs(to) < 14 ? 0 : Math.sign(to);
    if (now === look) return;
    look = now;
    redraw();
  };
  return {
    draw: (pen, { host, wicks }, frame) => {
      if (!out.isOn) drawFlames(pen, wicks, frame, 9);
      if (!host) return;
      middle = host.x;
      drawNearCount(pen, sprite, host, { look, areEyesOpen: frame % BLINKS_EVERY > 0 });
    },
    touchables: ({ stands, host }) => [
      ...stands.map(({ x, y, high }) => ({ x: x - 20, y: y - high - 8, right: x + 20, bottom: y })),
      ...(host ? [{ x: host.x - (NEAR_COUNT.width >> 1), y: host.y - NEAR_COUNT.height, right: host.x + (NEAR_COUNT.width >> 1), bottom: host.y }] : []),
    ],
    touch: () => out.start(),
    ends: [visitor.follow(followLight), hours.follow(repaint), () => out.end()],
  };
}
