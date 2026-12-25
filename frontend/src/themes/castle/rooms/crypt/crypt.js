import { dab } from '../../../pixel/effect.js';
import { followEach } from '../../../pixel/follow.js';
import { openScene } from '../../../pixel/scene.js';
import { EYES, FLAME } from '../../colors.js';
import { countAsBats } from '../../moves/bats.js';
import { CANDLES, CRYPT, paintCrypt } from './arches.js';
import { Coffin } from './Coffin.js';
import { COFFIN, paintCoffin } from './coffinPicture.js';
import { FilmShelf } from './FilmShelf.js';

// The end of every page: the crypt with the Count's coffin.

const NEAR = 60;
const TOP = CRYPT.ground - COFFIN.depth - COFFIN.above;

/**
 * Starts the scene in the footer. Returns how to end it.
 * @param {HTMLElement} footer
 * @param {import('../../light/Visitor.js').Visitor} visitor
 * @param {import('../../CountsHours.js').CountsHours} hours
 */
export function openCrypt(footer, visitor, hours) {
  let isLightNear = false;
  const handle = handleOf(footer, () => coffin.knock()); // before the shelf, so Tab goes from the coffin to its film
  const shelf = new FilmShelf(footer);
  const coffin = new Coffin({ hours, shelf, onChange: () => scene.paint(), onWake: () => countAsBats(areaOf(scene.canvas)) });
  const drawCoffin = coffinDrawer();

  const draw = (pen, width, height, frame) => {
    const middle = width >> 1;
    if (pen.canvas.picture?.width !== width) pen.canvas.picture = paintCrypt(width, middle).showOn(document.createElement('canvas'));
    pen.drawImage(pen.canvas.picture, 0, 0);
    CANDLES.forEach(([x, high], i) => drawFlame(pen, middle + x, CRYPT.ground - high, (frame + i) % 3));
    coffin.keepHours();
    drawCoffin(pen, middle, coffin.openness, coffin.wordsAt(frame));
    if (isLightNear && coffin.openness === 0) drawEyes(pen, middle);
  };
  const scene = openScene({ host: footer, height: () => CRYPT.height, fps: 3, draw });
  const stopHeadings = followEach('main h1', () => coffin.closeFilm()); // another page has other films
  const stop = visitor.follow((light) => {
    const { x, y, width } = areaOf(scene.canvas);
    const isNear = light !== null && Math.hypot(light.x - x - width / 2, light.y - y - COFFIN.above) < NEAR;
    if (isNear === isLightNear) return;
    isLightNear = isNear;
    scene.paint();
  });
  return () => {
    stop();
    stopHeadings();
    handle.remove();
    coffin.end();
    shelf.end();
    scene.end();
  };
}

/** What can be pressed is a real button, so it also works with the keyboard. */
function handleOf(footer, onKnock) {
  const handle = Object.assign(document.createElement('button'), { type: 'button', className: 'ct-coffin', ariaLabel: 'Knock on the coffin' });
  handle.addEventListener('click', onKnock);
  footer.append(handle);
  return handle;
}

/** Where the coffin is in the window right now, in our pixels. */
function areaOf(canvas) {
  const { left, top, width } = canvas.getBoundingClientRect();
  return { x: Math.round((left + width / 2) / 2 - COFFIN.width / 2), y: Math.round(top / 2) + TOP, width: COFFIN.width, height: COFFIN.above + COFFIN.depth };
}

/** Returns a function that draws the coffin, and paints it again only when something about it changed. */
function coffinDrawer() {
  const picture = document.createElement('canvas');
  let shows = '';
  return (pen, middle, openness, words) => {
    if (shows !== `${openness} ${words}`) paintCoffin(openness, words).showOn(picture);
    shows = `${openness} ${words}`;
    pen.drawImage(picture, middle - (COFFIN.width >> 1), TOP);
  };
}

function drawFlame(pen, x, y, shape) {
  dab(pen, FLAME.edge, x - (shape === 1 ? 1 : 0), y - 4, 1, 1);
  dab(pen, FLAME.body, x - 1, y - 3, 3, 2);
  dab(pen, FLAME.core, x, y - 3 + (shape === 2 ? 1 : 0), 1, 2);
  dab(pen, FLAME.edge, x, y - 1);
}

/** In the gap below the lid. */
function drawEyes(pen, middle) {
  const y = TOP + COFFIN.above - 3;
  for (const x of [middle - 6, middle + 3]) {
    dab(pen, EYES, x, y, 4, 2);
    dab(pen, '#ffd0b0', x + 1, y, 2);
  }
}
