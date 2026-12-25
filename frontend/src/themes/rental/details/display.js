import { brushOn } from '../../pixel/brush.js';
import { followElement } from '../../pixel/follow.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { MATERIAL, WALLS } from '../colors.js';
import { paintCounter } from '../shop/counter.js';
import { paintLamp, paintLitWall } from '../shop/lampLight.js';
import { paintBoard } from '../wood.js';

const ROOM_FOR_LAMP = 24; // above the posters

/** The card of the top pick is the display on the counter: a lamp hangs over the small posters. */
export const openDisplay = (hero) =>
  openCounter(hero, () => {
    const big = hero.querySelector('.HomeHero__heroPoster');
    const small = [...hero.querySelectorAll('.HomeHero__heroChoice')].filter((choice) => choice.offsetWidth);
    const stands = small.length ? small : [big];
    const isBeside = small.length > 0 && placeIn(small[0], hero).x > placeIn(big, hero).right;
    // On a phone the words are above the small posters, so there is no lamp.
    return { stands, under: isBeside ? small : [], alone: small.length && !isBeside ? big : null };
  });

/** Tonight's title stands on the counter, right under the lamp. */
export const openTonight = (card) =>
  openCounter(card, () => {
    const poster = card.querySelector('.Tonight__poster');
    return { stands: [poster], under: [poster], alone: null };
  });

/**
 * @param {HTMLElement} card
 * @param {() => {stands: Element[], under: Element[], alone: Element|null}} look  stands: what stands on the counter.
 *   under: what is under the lamp. alone: a poster that gets a small board of its own
 */
function openCounter(card, look) {
  const draw = (pen, width, height) => {
    const { stands, under, alone } = look();
    if (stands.some((element) => !element)) return;
    const sheet = new PixelSheet(width, height);
    paintDisplay(sheet, { stands: areaAround(stands, card), under: under.length ? areaAround(under, card) : null });
    if (alone) standAlone(sheet, placeIn(alone, card));
    pen.drawImage(sheet.showOn(document.createElement('canvas')), 0, 0);
  };
  const scene = openScene({ host: card, draw });
  const later = setTimeout(scene.paint, 300); // the posters have found their places
  const stop = followElement(card, ['aria-current'], scene.paint);
  return () => {
    clearTimeout(later);
    stop();
    scene.end();
  };
}

function paintDisplay(sheet, { stands, under }) {
  const brush = brushOn(sheet);
  const { width, height } = sheet;
  brush(MATERIAL.panel, 0, 0, width, height);
  if (under && under.y > ROOM_FOR_LAMP) {
    const [x, y] = [Math.round((under.x + under.right) / 2), Math.max(0, Math.round(under.y / 2) - 20)];
    const reach = stands.bottom - y;
    const spread = ((under.right - under.x) / 2 + 4) / reach; // no farther than the posters, so it never lies behind words
    paintLitWall(brush, { x: under.x - 24, y: 0, width: under.right - under.x + 48, height: stands.bottom }, [{ x, y, reach, spread }], WALLS.plaster);
    paintLamp(sheet, brush, { x, y });
  }
  paintCounter(brush, { y: stands.bottom - 1, width, height: height - stands.bottom + 1 });
}

function standAlone(sheet, { x, right, bottom }) {
  paintBoard(brushOn(sheet), x - 4, bottom - 1, right - x + 9, { face: 1, seed: 3, nails: 0 });
}

/** Where a part of the card is, in our pixels. */
function placeIn(element, card) {
  const [part, whole] = [element.getBoundingClientRect(), card.getBoundingClientRect()];
  const [x, y, right, bottom] = [part.left - whole.left, part.top - whole.top, part.right - whole.left, part.bottom - whole.top].map((value) =>
    Math.round(value / 2),
  );
  return { x, y, right, bottom };
}

function areaAround(elements, card) {
  const places = elements.map((element) => placeIn(element, card));
  const most = (side, choose) => choose(...places.map((place) => place[side]));
  return { x: most('x', Math.min), y: most('y', Math.min), right: most('right', Math.max), bottom: most('bottom', Math.max) };
}
