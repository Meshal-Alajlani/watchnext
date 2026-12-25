import { inWindow } from '../../../castle/scene/inWindow.js';
import { family } from './people.js';
import { followTurned } from './turned.js';
import { Moment } from '../../hall/Moment.js';

const NEAR = 30;
const CLOSED = 700; // milliseconds after a touch
const BLINKS_EVERY = 26; // frames. Each of them at another time

/** Their eyes follow the light, and turn red when it comes too near. Whoever touches one sees it close its eyes. */
export function liveWithPortraits({ visitor, redraw, repaint }) {
  const drawPerson = family();
  const closed = new Moment(CLOSED, redraw);
  let touched = -1;
  let looks = [];

  const lookFrom = ({ x, y, high }) => {
    const { place } = visitor;
    if (!place) return { look: 0, isNear: false };
    const away = place.x - x;
    const isNear = Math.hypot(away, place.y - inWindow({ y: y + high / 2 }).y) < NEAR;
    return { look: Math.abs(away) < 8 ? 0 : Math.sign(away), isNear };
  };
  let plan = null;
  const followLight = () => {
    if (!plan || plan.isTurned) return;
    const now = plan.pictures.map(lookFrom);
    if (JSON.stringify(now) === JSON.stringify(looks)) return;
    looks = now;
    redraw();
  };
  return {
    draw: (pen, now, frame) => {
      plan = now;
      if (plan.isTurned) return;
      plan.pictures.forEach((picture, i) => {
        const isBlinking = (frame + i * 7) % BLINKS_EVERY === 0 || (closed.isOn && i === touched);
        drawPerson(pen, picture, { ...(looks[i] ?? lookFrom(picture)), areOpen: !isBlinking });
      });
    },
    touchables: ({ pictures }) => pictures.map(({ x, y, across, high }) => ({ x: x - across, y, right: x + across, bottom: y + high })),
    touch: (_, which) => {
      touched = which;
      closed.start();
    },
    ends: [visitor.follow(followLight), followTurned(repaint), () => closed.end()],
  };
}
