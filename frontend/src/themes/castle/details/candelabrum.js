import { mix } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { openScene } from '../../pixel/scene.js';
import { FLAME } from '../colors.js';

const ABOVE = 16; // how much room the flame has over the bar; twice that is in styles/navigation.css
const HIGH = 5; // of the candle that burns
const FPS = 6;
const SMOKES = 5; // frames

/**
 * The tab bar is a candelabrum: a candle for each tab, and that of the tab you are on burns. Only this one stands above the
 * bar. Of the others there are stumps on it, so they never cover what the page says.
 * @param {HTMLElement} bar
 * @param {import('../castle.js').Dress} dress
 */
export function lightTabs(bar, { material, metal }) {
  let current = tabOf(bar);
  let previous = -1;
  let since = SMOKES; // frames since the tab changed

  const draw = (pen, width, height, frame) => {
    since++;
    const tabs = bar.querySelectorAll('.TabBar__tab').length || 1;
    dab(pen, material.panel, 0, ABOVE, width, height);
    dab(pen, material.rim, 0, ABOVE, width, 1);
    for (let tab = 0; tab < tabs; tab++) {
      const x = Math.round(((tab + 0.5) * width) / tabs);
      if (tab === current) {
        drawCandle(pen, x, material.rim);
        drawFlame(pen, x, ABOVE - HIGH, since < 2 ? 0 : 1 + (frame % 3));
      } else {
        drawStump(pen, x, metal);
        if (tab === previous && since < SMOKES) drawSmoke(pen, x, ABOVE - 2 - since);
      }
    }
  };
  const scene = openScene({ host: bar, height: () => Math.ceil(bar.clientHeight / 2) + ABOVE, fps: FPS, draw });
  const stop = followElement(bar, ['class'], () => {
    const tab = tabOf(bar);
    if (tab === current) return;
    [previous, current, since] = [current, tab, 0];
    scene.paint();
  }, () => {});
  return () => {
    stop();
    scene.end();
  };
}

const tabOf = (bar) => [...bar.querySelectorAll('.TabBar__tab')].findIndex((tab) => tab.matches('.TabBar__active'));

function drawCandle(pen, x, holder) {
  dab(pen, FLAME.wax, x - 1, ABOVE - HIGH, 3, HIGH);
  dab(pen, FLAME.waxShade, x + 1, ABOVE - HIGH + 1, 1, HIGH - 1);
  dab(pen, holder, x - 3, ABOVE - 1, 7, 1);
}

function drawStump(pen, x, metal) {
  dab(pen, mix(metal, '#0a0609', 0.2), x - 1, ABOVE + 1, 3, 2);
  dab(pen, mix(metal, '#0a0609', 0.45), x - 2, ABOVE + 3, 5, 1);
}

/** shape: 0 is just lit, 1 to 3 burn */
function drawFlame(pen, x, top, shape) {
  if (shape === 0) {
    dab(pen, FLAME.body, x, top - 2, 1, 2);
    return;
  }
  dab(pen, FLAME.edge, x + (shape === 2 ? 1 : 0), top - 6);
  dab(pen, FLAME.body, x, top - 5);
  dab(pen, FLAME.body, x - 1, top - 4, 3, 3);
  dab(pen, FLAME.core, x, top - (shape === 3 ? 3 : 4), 1, 2);
  dab(pen, FLAME.edge, x, top - 1);
}

function drawSmoke(pen, x, y) {
  dab(pen, '#6f6480', x, y);
  dab(pen, '#4a4058', x + 1, y - 2);
  dab(pen, '#4a4058', x, y - 4);
}
