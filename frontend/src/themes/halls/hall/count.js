import { dab } from '../../pixel/effect.js';
import { bothHalves, rowsOf, spriteOf } from '../../pixel/letters.js';
import { BLOOD, BONE, EYES } from '../../castle/colors.js';

const COLORS = {
  h: '#1b1324', H: '#33273f', f: '#c3b1bd', s: '#77637d', b: '#1b1324', m: '#5e3547', w: BONE,
  c: '#060409', o: '#3b2d50', r: BLOOD.deep, R: BLOOD.body,
};
const drawn = (text) => bothHalves(rowsOf(text), 1);

const HEAD = `..........hhh .........hhhh ....c....hhfh ....cc...hfff ....crr..hsfs ....crrr..fff ....ccrrr.fff ....cccrrr.ff
  .....ccrrrrfw .....cccrrrrw ....occcccrrR ....occcccccr ...occccccccr`;
const BODY = `${'...occccccccr '.repeat(5)}${'..occcccccccc '.repeat(5)}${'.occccccccccc '.repeat(5)}`;
/** Seen from far away. */
const FAR = drawn(`${HEAD} ${BODY} occcccccccccc occc.cccccccc oc...ccc.cccc`);
/** Seen from near, down to his collar. */
const NEAR = drawn(`..............hhhhhh ............hhHHHhhh ...........hhHhhhhhh ..........hhhhhhhhhh ..........hhhfhhhhhh
  ..c.......hhfffffhhh ..cc......hhffffffhh ..crc.....hhfffffffh ..crrc....hfbbffffff ..crrrc...hfffbbbfff ..crrrrc..hfssssssff
  ...crrrrc.ffssssssff ...ccrrrrc.fffffffss ....crrrrrcfffffffff ....ccrrrrrcffffffff ....cccrrrrrfffmmmmm ....ccccrrrrrfffwfff
  ...occcccrrrrrffffff ...occccccrrrrr.ffff ..occcccccccrrrrr.ff ..occccccccccrrrrrww .occcccccccccccrrrww .occccccccccccccrrRR
  occcccccccccccccccRR`);
const NEAR_EYES = 11;

/** Him from near, in other colors: the letters are those of COLORS. */
export const nearCountIn = (colors) => spriteOf(NEAR, { ...COLORS, ...colors });

/** Only his cloak, seen from far away and in these colors: c outside, o its edge, r and R inside. */
export const farCloakIn = (colors) => spriteOf(FAR, colors);

export const FAR_COUNT = { width: FAR[0].length, height: FAR.length };
/** eyes: the row they are in, and how far from the middle each of them begins. They're 3 wide. */
export const NEAR_COUNT = { width: NEAR[0].length, height: NEAR.length, eyes: { y: NEAR_EYES, at: [-6, 4] } };

export const countSprite = () => spriteOf(NEAR, COLORS);

/** @param {{x: number, y: number}} place  the middle of his collar */
export function drawNearCount(pen, sprite, place, { look, areEyesOpen }) {
  const [x, y] = [place.x - (NEAR_COUNT.width >> 1), place.y - NEAR_COUNT.height + 1];
  pen.drawImage(sprite, x, y);
  const middle = x + (NEAR_COUNT.width >> 1) + look;
  for (const eye of NEAR_COUNT.eyes.at.map((at) => middle + at)) {
    dab(pen, areEyesOpen ? EYES : COLORS.b, eye, y + NEAR_EYES, 3);
    if (areEyesOpen) dab(pen, '#ffd0b0', eye + 1, y + NEAR_EYES);
  }
}
