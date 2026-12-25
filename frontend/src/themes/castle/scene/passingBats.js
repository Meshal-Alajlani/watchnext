import { BAT, flyingBats } from '../bat.js';

const FLIGHT = 44; // frames from one side of the moon to the other
const EVERY = 110; // frames from one flock to the next
const FLOCK = [{ behind: 0, up: 0 }, { behind: 9, up: 7 }, { behind: 15, up: -5 }, { behind: 24, up: 3 }];

/** Now and then a few bats cross the moon. */
export function passingBats() {
  const sprites = flyingBats('#0d0812');
  return (pen, { moon }, frame) => {
    const at = frame % EVERY;
    if (at > FLIGHT) return;
    const reach = moon.radius + 26;
    FLOCK.forEach(({ behind, up }, i) => {
      const x = Math.round(moon.x + reach - (at / FLIGHT) * 2 * (reach + 12) + behind);
      const y = Math.round(moon.y - 6 + up + Math.sin((at + i * 5) / 5) * 3);
      if (Math.hypot(x - moon.x, y - moon.y) < reach) pen.drawImage(sprites[(frame + i) & 1], x - (BAT.width >> 1), y);
    });
  };
}
