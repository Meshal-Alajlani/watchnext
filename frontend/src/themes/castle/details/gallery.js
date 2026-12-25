import { hasDot } from '../../pixel/chance.js';
import { dab } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { openScene } from '../../pixel/scene.js';
import { BLOOD, FLAME, STONE } from '../colors.js';

const FLOOR = 8; // how high the carpet is

/** The card of the top pick is a wall of the castle: its small posters hang there, and a candle lights the chosen one. */
export function hangGallery(hero) {
  const scene = openScene({ host: hero, draw: (pen, width, height) => drawWall(pen, width, height, hero) });
  const later = setTimeout(scene.paint, 300); // the posters have found their places
  const stop = followElement(hero, ['aria-current'], scene.paint);
  return () => {
    clearTimeout(later);
    stop();
    scene.end();
  };
}

function drawWall(pen, width, height, hero) {
  drawFloor(pen, width, height);
  const pictures = [...hero.querySelectorAll('.HomeHero__heroChoice')].filter((picture) => picture.offsetWidth);
  const chosen = pictures.find((picture) => picture.ariaCurrent === 'true');
  if (chosen) drawLight(pen, placeIn(chosen));
  pictures.map(placeIn).forEach((place) => drawString(pen, place));
}

/** Where a part of the card is, in our pixels. */
function placeIn({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) {
  const [x, y, width, height] = [offsetLeft, offsetTop, offsetWidth, offsetHeight].map((value) => Math.round(value / 2));
  return { x, y, width, height };
}

function drawFloor(pen, width, height) {
  const y = height - FLOOR;
  dab(pen, STONE.redRim, 1, y, width - 2);
  dab(pen, BLOOD.deep, 1, y + 1, width - 2, FLOOR);
  dab(pen, '#4d0c18', 1, y + 3, width - 2, FLOOR);
  for (let x = 6; x < width - 6; x += 10) {
    dab(pen, '#8a5a3a', x, y + 4, 5);
    dab(pen, '#8a5a3a', x + 1, y + 3, 3, 3);
    dab(pen, '#4d0c18', x + 2, y + 4);
  }
}

/** From the nail, down to both corners of the frame. */
function drawString(pen, { x, y, width }) {
  const middle = x + (width >> 1);
  for (let i = 0; i < 6; i++) {
    dab(pen, STONE.rim, middle - i * 2 - 1, y - 7 + i, 2);
    dab(pen, STONE.rim, middle + i * 2, y - 7 + i, 2);
  }
  dab(pen, '#a07a50', middle, y - 8);
}

/** A warm round of light behind the chosen one. */
function drawLight(pen, { x, y, width, height }) {
  const [middleX, middleY] = [x + width / 2, y + height / 2 - 4];
  const reach = height * 0.5 + 16;
  for (let j = Math.floor(middleY - reach); j < middleY + reach; j++) {
    for (let i = Math.floor(middleX - reach); i < middleX + reach; i++) {
      const part = Math.hypot(i - middleX, j - middleY) / reach;
      if (part < 0.72 && hasDot(i, j, 1.25 - part)) dab(pen, '#39221f', i, j);
      else if (part < 1 && hasDot(i, j, 1.15 - part)) dab(pen, '#26171f', i, j);
    }
  }
  const top = y - 13;
  dab(pen, FLAME.body, middleX - 1, top, 2, 2);
  dab(pen, FLAME.core, middleX, top + 1);
  dab(pen, FLAME.edge, middleX, top - 1);
}
