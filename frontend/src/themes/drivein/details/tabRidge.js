import { wantsCalm } from '../../pixel/calm.js';
import { wavesFrom } from '../../pixel/chance.js';
import { dab, inSteps } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { fitCanvas } from '../../pixel/PixelSheet.js';
import { SUN } from '../palettes.js';
import { woodOf } from '../signs.js';

const ABOVE = 14; // how far the peak rises over the bar
const PEAK = 7;
const TABS = 5;
// Changing the tab: the new peak grows while the old one sinks.
const MOVE = [[2, 5], [5, 2], [PEAK, 0]];

/** The upper edge of the tab bar is a ridge, with a peak and a flag at the tab you are on. */
export function raiseRidge(bar, palette) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-scene';
  bar.prepend(canvas);
  let current = tabOf(bar);
  let previous = -1;

  const draw = (peak = PEAK, oldPeak = 0) => {
    const width = Math.ceil(bar.clientWidth / 2);
    if (!width || !bar.clientHeight) return;
    fitCanvas(canvas, width, Math.ceil(bar.clientHeight / 2) + ABOVE);
    drawRidge(canvas, { current, previous, peak, oldPeak }, palette);
  };
  const onChange = () => {
    const tab = tabOf(bar);
    if (tab === current) return;
    [previous, current] = [current, tab];
    if (wantsCalm()) draw();
    else inSteps(MOVE.map(([peak, oldPeak]) => () => draw(peak, oldPeak)), 70);
  };
  draw();
  const stop = followElement(bar, ['class'], onChange, () => draw());
  return () => {
    stop();
    canvas.remove();
  };
}

const tabOf = (bar) => [...bar.querySelectorAll('.TabBar__tab')].findIndex((tab) => tab.matches('.TabBar__active'));

function drawRidge(canvas, { current, previous, peak, oldPeak }, palette) {
  const pen = canvas.getContext('2d');
  const wood = woodOf(palette);
  const waves = wavesFrom(17);
  const middleOf = (tab) => Math.round((tab + 0.5) * (canvas.width / TABS));
  const middle = middleOf(current);
  const riseAt = (x, tab, height) => (tab < 0 ? 0 : height - Math.round(Math.abs(x - middleOf(tab)) * 0.55));
  const edgeAt = (x) => {
    const ground = ABOVE + 1 + Math.round(waves(x / 7) * 2 - 1);
    return ground - Math.max(0, riseAt(x, current, peak), riseAt(x, previous, oldPeak));
  };

  for (let x = 0; x < canvas.width; x++) {
    const y = edgeAt(x);
    const isPeak = current >= 0 && Math.abs(x - middle) < peak * 1.8;
    const isSunny = x >= middle;
    dab(pen, wood.panel, x, y, 1, canvas.height - y);
    if (isPeak && peak > 3) dab(pen, isSunny ? wood.line : wood.raised, x, y, 1, Math.max(0, ABOVE + 2 - y));
    dab(pen, isPeak && !isSunny ? '#4a5a90' : palette.rim, x, y);
  }
  if (current >= 0 && peak === PEAK) drawSummit(pen, middle, edgeAt(middle));
}

/** Snow, and the flag. */
function drawSummit(pen, x, y) {
  dab(pen, '#ffffff', x, y, 2, 2);
  dab(pen, '#ffffff', x + 1, y + 1, 2, 2);
  dab(pen, '#ffffff', x - 1, y + 1);
  dab(pen, '#f1eee6', x, y - 7, 1, 7);
  dab(pen, SUN, x + 1, y - 7, 5, 2);
  dab(pen, SUN, x + 1, y - 5, 3);
  dab(pen, '#c98a2b', x + 1, y - 4, 4);
}
