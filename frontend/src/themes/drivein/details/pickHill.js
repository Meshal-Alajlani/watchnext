import { wavesFrom } from '../../pixel/chance.js';
import { mix } from '../../pixel/colors.js';
import { dab } from '../../pixel/effect.js';
import { followElement } from '../../pixel/follow.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { paintCar } from '../landscape/cars.js';
import { SUN } from '../palettes.js';
import { woodOf } from '../signs.js';

const WIDE_FROM = 640; // from this width of the window, the small posters stand beside the text
const CARS = [{ kind: 0, paint: 1 }, { kind: 1, paint: 0 }];

/** In the card of the top pick: its posters stand on posts on a hill, and a car's headlights shine on the chosen one. */
export function openPickHill(hero, palette) {
  const cars = CARS.map((car) => spriteOfCar(car, palette));
  const scene = openScene({ host: hero, draw: (pen, width, height) => drawHill(pen, { width, height, hero, cars }, palette) });
  setTimeout(scene.paint, 300); // the posters have found their places
  const stop = followElement(hero, ['aria-current'], scene.paint);
  return () => {
    stop();
    scene.end();
  };
}

function spriteOfCar(car, palette) {
  const sheet = new PixelSheet(22, 14);
  paintCar(sheet, 0, 1, car, palette);
  return sheet.showOn(document.createElement('canvas'));
}

function drawHill(pen, { width, height, hero, cars }, palette) {
  const isWide = window.innerWidth > WIDE_FROM;
  const hill = isWide ? 11 : 7;
  const waves = wavesFrom(23);
  const edge = (x) => height - hill + Math.round(waves(x / 26) * 4 - 2);
  const lamp = Math.round(width * 0.44);
  const poster = hero.querySelector('.HomeHero__heroPoster');
  const signs = [...hero.querySelectorAll('.HomeHero__heroChoice')].filter((sign) => sign.offsetWidth);
  const chosen = signs.find((sign) => sign.ariaCurrent === 'true');
  const lit = chosen && placeIn(chosen);

  if (lit && isWide) drawBeam(pen, lamp, lit, height - hill - 3, palette);
  if (poster && isWide) drawPosterPosts(pen, placeIn(poster), edge, palette);
  signs.map(placeIn).forEach((sign) => {
    const x = sign.x + (sign.width >> 1);
    drawPost(pen, x - 1, sign.y + sign.height - 3, edge(x) + 1, palette);
  });
  drawGround(pen, { width, height, edge, waves }, palette);
  if (lit) lightGround(pen, lit, edge, palette);

  const places = !isWide ? [9, width - 31] : signs.length ? [lamp - 14, lamp + 22] : [width - 78, width - 42];
  places.forEach((x, i) => pen.drawImage(cars[i], x, height - hill - (isWide ? 8 : 6)));
  dab(pen, palette.hill[2], 1, height - 2, width - 2, 2);
}

/** Where a part of the card is, in our pixels. */
function placeIn({ offsetLeft, offsetTop, offsetWidth, offsetHeight }) {
  const [x, y, width, height] = [offsetLeft, offsetTop, offsetWidth, offsetHeight].map((value) => Math.round(value / 2));
  return { x, y, width, height };
}

function drawPost(pen, x, y, foot, palette) {
  dab(pen, palette.steel[1], x, y, 2, foot - y);
  dab(pen, palette.steel[0], x + 1, y, 1, foot - y);
}

function drawPosterPosts(pen, { x, y, width, height }, edge, palette) {
  for (const post of [x + 10, x + width - 12]) drawPost(pen, post, y + height - 1, edge(x) + 1, palette);
}

/** From the car's lamps up to the chosen poster, in two steps of light. */
function drawBeam(pen, lamp, { x, y, width, height }, from, palette) {
  const { panel } = woodOf(palette);
  for (const [grow, light] of [[8, 0.05], [0, 0.13]]) {
    const color = mix(panel, SUN, light);
    for (let at = lamp; at < x + width + 4; at++) {
      const up = Math.round(Math.min(1, (at - lamp) / (x - lamp)) * (height * 0.5 + grow));
      dab(pen, color, at, from - up, 1, up + 5);
    }
    dab(pen, color, x - 3 - grow / 2, y - 5 - grow / 2, width + 6 + grow, pen.canvas.height);
  }
}

function drawGround(pen, { width, height, edge, waves }, palette) {
  const [rim, grass, middle] = palette.hill;
  for (let x = 1; x < width - 1; x++) {
    const y = edge(x);
    dab(pen, rim, x, y);
    dab(pen, grass, x, y + 1, 1, 2);
    dab(pen, middle, x, y + 3, 1, height - y);
    if (waves(x * 0.45 + 60) > 0.66) dab(pen, rim, x, y - 1);
  }
}

function lightGround(pen, lit, edge, palette) {
  for (let x = lit.x - 5; x < lit.x + lit.width + 5; x++) {
    dab(pen, SUN, x, edge(x));
    dab(pen, mix(palette.hill[1], SUN, 0.4), x, edge(x) + 1, 1, 2);
  }
}
