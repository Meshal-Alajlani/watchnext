import { brushOn } from '../../pixel/brush.js';
import { wantsCalm } from '../../pixel/calm.js';
import { inSteps } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { rowsOf } from '../../pixel/letters.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { COUNTER, DARK, LIGHT, TEAL, WOOD } from '../colors.js';

const ABOVE = 9; // how far the lamp rises over the bar; twice that is in styles/navigation.css
const LAMP = rowsOf(`........k........ .......khk....... ......khttk...... .....khttmmk..... ....khtttmmmk.... ...khttttmmmmk...
  .kkkkkkkkkkkkkkk. ....yLLLLLLLy.... .....yyyyyyy.....`);
const COLORS = { k: DARK, h: TEAL.light, t: TEAL.body, m: TEAL.shade, L: LIGHT.core, y: LIGHT.body };
const BEAM = { outer: '#4a2c34', inner: '#5c382f' };
const TABS = 5;
const MOVE = [0.35, 0.7, 0.92, 1]; // how far the lamp has come, step by step

/** The tab bar is the edge of the counter. A lamp runs along it to the tab you are on. */
export function hangTabLamp(bar) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-scene';
  bar.prepend(canvas);
  let current = tabOf(bar);

  const draw = (tab = current) => {
    const width = Math.ceil(bar.clientWidth / 2);
    if (width && bar.clientHeight) paintBar(width, Math.ceil(bar.clientHeight / 2), tab).showOn(canvas);
  };
  const onChange = () => {
    const tab = tabOf(bar);
    if (tab === current) return;
    const from = current;
    current = tab;
    if (wantsCalm() || from < 0 || tab < 0) draw();
    else inSteps(MOVE.map((part) => () => draw(from + (tab - from) * part)), 45);
  };
  draw();
  const stop = followElement(bar, ['class'], onChange, () => draw());
  return () => {
    stop();
    canvas.remove();
  };
}

const tabOf = (bar) => [...bar.querySelectorAll('.TabBar__tab')].findIndex((tab) => tab.matches('.TabBar__active'));

/** tab: where the lamp is; between two tabs while it moves. -1: there is none */
function paintBar(width, height, tab) {
  const sheet = new PixelSheet(width, height + ABOVE);
  const brush = brushOn(sheet);
  const x = Math.round((tab + 0.5) * (width / TABS));
  brush(COUNTER.front, 0, ABOVE, width, height);
  if (tab >= 0) paintBeam(brush, x, height);
  brush(WOOD.top, 0, ABOVE, width);
  brush(WOOD.edge, 0, ABOVE + 1, width);
  brush(WOOD.shade, 0, ABOVE + 2, width);
  if (tab >= 0) sheet.stamp(LAMP, x - 8, ABOVE - 6, COLORS);
  return sheet;
}

/** It gets wider in steps, like the light of every lamp here. */
function paintBeam(brush, x, height) {
  for (let y = 0; y < height; y++) {
    const half = 7 + Math.floor(y / 4) * 2;
    brush(BEAM.outer, x - half, ABOVE + y, half * 2 + 1);
    brush(BEAM.inner, x - half + 4, ABOVE + y, half * 2 - 7);
  }
}
