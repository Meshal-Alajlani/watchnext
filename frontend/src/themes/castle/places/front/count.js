import { dab } from '../../../pixel/effect.js';
import { bothHalves, rowsOf, spriteOf } from '../../../pixel/letters.js';
import { BLOOD, BONE, EYES } from '../../colors.js';

const COLORS = {
  h: '#1b1324', H: '#33273f', f: '#c3b1bd', s: '#77637d', b: '#1b1324', m: '#5e3547', w: BONE,
  c: '#060409', o: '#3b2d50', r: BLOOD.deep, R: BLOOD.body,
};
const drawn = (text) => bothHalves(rowsOf(text), 1);

const HEAD = `..........hhh .........hhhh ....c....hhfh ....cc...hfff ....crr..hsfs ....crrr..fff ....ccrrr.fff ....cccrrr.ff
  .....ccrrrrfw .....cccrrrrw ....occcccrrR ....occcccccr ...occccccccr`;
const BODY = `${'...occccccccr '.repeat(5)}${'..occcccccccc '.repeat(5)}${'.occccccccccc '.repeat(5)}`;
/** Standing on the wall, seen from far away. The wind moves the hem of his cloak. */
const FAR = [
  drawn(`${HEAD} ${BODY} occcccccccccc occc.cccccccc oc...ccc.cccc`),
  drawn(`${HEAD} ${BODY} occcccccccccc oc.cccccccccc ...ccc.cc.ccc`),
];
const FAR_EYES = 4; // in this row

/** Behind the card. */
const NEAR = drawn(`..............hhhhhh ............hhHHHhhh ...........hhHhhhhhh ..........hhhhhhhhhh ..........hhhfhhhhhh
  ..c.......hhfffffhhh ..cc......hhffffffhh ..crc.....hhfffffffh ..crrc....hfbbffffff ..crrrc...hfffbbbfff ..crrrrc..hfssssssff
  ...crrrrc.ffssssssff ...ccrrrrc.fffffffss ....crrrrrcfffffffff ....ccrrrrrcffffffff ....cccrrrrrfffmmmmm ....ccccrrrrrfffwfff
  ...occcccrrrrrffffff ...occccccrrrrr.ffff ..occcccccccrrrrr.ff ..occccccccccrrrrrww .occcccccccccccrrrww .occccccccccccccrrRR
  occcccccccccccccccRR`);
const NEAR_EYES = 11;

export const FAR_COUNT = { width: FAR[0][0].length, height: FAR[0].length };
const NEAR_COUNT = { width: NEAR[0].length, height: NEAR.length };

export function countSprites() {
  return { far: FAR.map((rows) => spriteOf(rows, COLORS)), near: spriteOf(NEAR, COLORS) };
}

/**
 * @param {{x: number, y: number}} place  between his feet
 * @param {{frame: number, look: -1|0|1, areEyesOpen: boolean}} mood
 */
export function drawFarCount(pen, sprites, place, { frame, look, areEyesOpen }) {
  const [x, y] = [place.x - (FAR_COUNT.width >> 1), place.y - FAR_COUNT.height + 2];
  pen.drawImage(sprites.far[frame >> 1 & 1], x, y);
  const middle = x + (FAR_COUNT.width >> 1) + look;
  for (const eye of [middle - 2, middle + 2]) dab(pen, areEyesOpen ? EYES : COLORS.s, eye, y + FAR_EYES);
}

/** @param {{x: number, y: number}} place  the middle of his collar */
export function drawNearCount(pen, sprites, place, { look, areEyesOpen }) {
  const [x, y] = [place.x - (NEAR_COUNT.width >> 1), place.y - NEAR_COUNT.height + 1];
  pen.drawImage(sprites.near, x, y);
  const middle = x + (NEAR_COUNT.width >> 1) + look;
  for (const eye of [middle - 6, middle + 4]) {
    dab(pen, areEyesOpen ? EYES : COLORS.b, eye, y + NEAR_EYES, 3);
    if (areEyesOpen) dab(pen, '#ffd0b0', eye + 1, y + NEAR_EYES);
  }
}
