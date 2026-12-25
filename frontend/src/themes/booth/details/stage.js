import { brushOn } from '../../pixel/brush.js';
import { wantsCalm } from '../../pixel/calm.js';
import { inSteps } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { BEAM, DARK, PANEL } from '../colors.js';
import { paintCurtain, paintPelmet } from '../hall/curtain.js';

const MOST = 13; // of a side curtain
const LIGHT = { outer: '#1a171a', inner: '#26211d', bright: BEAM.deep };
const NARROW = 240; // up to this width the pelmet is a small one

/**
 * A card is a stage between two curtains, and the light falls on its poster. When the title changes, the lamp flickers.
 * @param {HTMLElement} card
 * @param {string} poster  the selector of the poster in it
 */
export function openStage(card, poster) {
  let isBright = false;
  const draw = (pen, width, height) => {
    const sheet = new PixelSheet(width, height);
    paintStage(brushOn(sheet), { width, height, side: curtainOf(card), light: lightOn(card.querySelector(poster), card), isBright });
    pen.drawImage(sheet.showOn(document.createElement('canvas')), 0, 0);
  };
  const scene = openScene({ host: card, draw });
  const later = setTimeout(scene.paint, 300); // the poster has found its place
  const flicker = () => {
    const steps = wantsCalm() ? [false] : [true, false];
    inSteps(steps.map((now) => () => {
      isBright = now;
      scene.paint();
    }), 80);
  };
  const stop = followElement(card, ['aria-current'], flicker, scene.paint);
  return () => {
    clearTimeout(later);
    stop();
    scene.end();
  };
}

/** No wider than the card's own margin, so nothing hangs before the words. */
const curtainOf = (card) => Math.max(3, Math.min(MOST, Math.floor(parseFloat(getComputedStyle(card).paddingRight) / 2) - 3));

/** Around the middle of the poster, in our pixels. */
function lightOn(poster, card) {
  if (!poster?.clientWidth) return null;
  const [part, whole] = [poster.getBoundingClientRect(), card.getBoundingClientRect()];
  return {
    x: (part.left - whole.left + part.width / 2) / 2,
    y: (part.top - whole.top + part.height / 2) / 2,
    width: part.width * 0.95,
    height: part.height * 0.5,
  };
}

function paintStage(brush, { width, height, side, light, isBright }) {
  const isNarrow = width <= NARROW;
  brush(PANEL, 0, 0, width, height);
  if (light) paintLight(brush, width, height, light, isBright);
  brush(BEAM.shade, 0, height - 5, width); // the edge of the stage
  brush(BEAM.deep, 0, height - 4, width, 3);
  brush(DARK, 0, height - 1, width);
  const curtain = { y: 1, width: side, height: height - 3 };
  paintCurtain(brush, { ...curtain, x: 0 }, { seed: 7 });
  paintCurtain(brush, { ...curtain, x: width - side }, { seed: 7, lightFrom: 'left' });
  paintPelmet(brush, { x: 0, y: 0, width, deep: isNarrow ? 7 : 9, bow: isNarrow ? 18 : 24 });
}

/** In two hard steps, and never behind words with a pattern. */
function paintLight(brush, width, height, light, isBright) {
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const away = Math.hypot((x - light.x) / light.width, (y - light.y) / light.height);
      if (away < 1) brush(away > 0.74 ? LIGHT.outer : isBright ? LIGHT.bright : LIGHT.inner, x, y, 2, 2);
    }
  }
}
