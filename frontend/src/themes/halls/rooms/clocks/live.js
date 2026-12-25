import { flyingBats, BAT } from '../../../castle/bat.js';
import { followShows } from '../../../castle/places/gate/showsOnPage.js';
import { dab } from '../../../pixel/effect.js';
import { Moment } from '../../hall/Moment.js';
import { GLASS, pointAt } from './face.js';

const HAND = '#1c0c08';
const DONE = '#a02530'; // the part of the rim that is over
const SWING = [-5, -4, 0, 4, 5, 4, 0, -4]; // of the pendulum, frame by frame
const STRIKES = 2600; // milliseconds
const HOUR = 60 * 60 * 1000;

/** The hands, and the pendulum. A touch makes them all strike: the hands go around once, and a bat comes out of the great clock. */
export function liveWithClocks({ redraw, repaint }) {
  const striking = new Moment(STRIKES, redraw);
  const bats = flyingBats('#0b0609');
  const timeNow = () => ((Date.now() - new Date().getTimezoneOffset() * 60 * 1000) / HOUR) % 12;

  return {
    draw: (pen, { great, small }, frame) => {
      const around = striking.time / STRIKES;
      drawPendulum(pen, great, frame);
      drawHands(pen, great, [[timeNow() / 12 + around, 0.5], [(timeNow() % 1) + around * 3, 0.74]]);
      small.filter(({ part }) => part === null).forEach((clock) => drawHands(pen, clock, [[0, 0.5]]));
      for (const clock of small.filter(({ part }) => part !== null)) {
        drawDone(pen, clock);
        drawHands(pen, clock, [[clock.part + around, 0.62]]);
      }
      if (striking.isOn) drawBat(pen, bats[(striking.time >> 7) & 1], great, around);
    },
    touchables: ({ great, small }) =>
      [great, ...small].map(({ x, y, radius, bottom = y + radius }) => ({ x: x - radius, y: y - radius, right: x + radius, bottom })),
    touch: () => striking.start(),
    ends: [followShows(repaint), () => striking.end()],
  };
}

/** hands: [where it points, how long as a part of the face] */
function drawHands(pen, { x, y, radius }, hands) {
  for (const [turn, long] of hands) {
    for (let i = 0; i <= radius * long; i += 0.5) {
      const [across, down] = pointAt(turn, i);
      dab(pen, HAND, x + across, y + down);
    }
  }
  dab(pen, HAND, x - 1, y - 1, 2, 2);
}

/** What the user has seen of the season, around the edge of the face. */
function drawDone(pen, { x, y, radius, part }) {
  const steps = radius * 8;
  for (let i = 0; i <= steps * part; i++) {
    const [across, down] = pointAt(i / steps, radius - 2);
    dab(pen, DONE, x + across, y + down);
  }
}

function drawPendulum(pen, { x, y, radius, bottom }, frame) {
  const top = y + radius + 1;
  const end = bottom - 8;
  if (end - top < 5) return;
  const across = Math.max(-GLASS + 2, Math.min(GLASS - 2, SWING[frame % SWING.length]));
  for (let row = top; row < end; row++) dab(pen, '#86602f', x + Math.round((across * (row - top)) / (end - top)), row);
  dab(pen, '#d8a656', x + across - 1, end - 1, 4, 3);
  dab(pen, '#d8a656', x + across, end - 2, 2, 5);
}

/** It comes out over the clock, looks around, and goes back in. */
function drawBat(pen, bat, { x, y, radius }, part) {
  const out = Math.round(Math.min(1, Math.sin(part * Math.PI) * 1.8) * 26);
  if (out > 1) pen.drawImage(bat, x + radius + out - (BAT.width >> 1) - 12, y - radius + 6 - Math.round(out / 6));
}
