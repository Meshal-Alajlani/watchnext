import { followSaved } from '../../../castle/places/cellar/savedTitles.js';
import { dab } from '../../../pixel/effect.js';
import { Moment } from '../../hall/Moment.js';
import { colorOf } from './heap.js';

const HOPS = 900; // milliseconds a coin is in the air
const HANDFUL = 14;
const GLINT_EVERY = 5; // frames

/** Now and then a coin glints. Whoever reaches into the heap throws some of them up. */
export function liveWithGold({ redraw, repaint }) {
  const hopping = new Moment(HOPS, redraw);
  let handful = [];

  return {
    draw: (pen, { heap: { coins } }, frame) => {
      if (!coins.length) return;
      drawGlint(pen, coins[(Math.floor(frame / GLINT_EVERY) * 37) % coins.length], frame % GLINT_EVERY);
      if (hopping.isOn) handful.forEach((coin) => drawHopping(pen, coin, hopping.time / HOPS));
    },
    touchables: ({ heap, chest, half }) => [{ x: chest.x - half, y: Math.min(heap.top, chest.y - 30), right: chest.x + half, bottom: chest.y + 6 }],
    touch: ({ heap: { coins } }) => {
      const high = coins.slice(0, Math.ceil(coins.length / 2)); // those at the top
      const start = Math.floor(Math.random() * high.length);
      handful = Array.from({ length: Math.min(HANDFUL, high.length) }, (_, i) => {
        const coin = high[(i * 23 + start) % high.length];
        return { ...coin, far: (Math.random() - 0.5) * 34, high: 12 + Math.random() * 18 };
      });
      hopping.start();
    },
    ends: [followSaved(repaint), () => hopping.end()],
  };
}

function drawGlint(pen, { x, y }, step) {
  if (step > 2) return;
  dab(pen, '#fff3d0', x + 1, y);
  if (step !== 1) return;
  for (const [across, down] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dab(pen, '#e8b25e', x + 1 + across, y + down);
}

/** It turns as it flies: from the side it's only a line. */
function drawHopping(pen, coin, part) {
  const x = Math.round(coin.x + coin.far * part);
  const y = Math.round(coin.y - Math.sin(part * Math.PI) * coin.high);
  const isFlat = Math.floor(part * 9) % 2 === 0;
  dab(pen, colorOf(coin), x, y, isFlat ? 3 : 1, isFlat ? 2 : 3);
}
