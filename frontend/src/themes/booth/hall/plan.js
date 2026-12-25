import { DARK } from '../colors.js';
import { PROJECTOR } from './projector.js';

/**
 * Decides where everything in the hall goes, without drawing anything.
 * @typedef {{x: number, y: number, width: number, height: number}} Box
 * @typedef {object} Arrangement
 * @property {number} [ledge]       the y of the ledge that the projector stands on
 * @property {number} [desk]        how far down the front of the ledge goes, when buttons lie on it
 * @property {Box} [farScreen]      a screen at the other end of the hall
 * @property {Box} [titleScreen]    a screen with the heading of the page on it, so the heading is dark on light
 * @property {import('./projector.js').Projector} [projector]
 * @property {{x: number, top: number, bottom: number}} [target]  where its light falls
 * @property {import('./seats.js').Row[]} [seats]
 * @property {{x: number, y: number, width: number, deep: number, bow: number}} [pelmet]
 *
 * @typedef {import('../../pixel/page.js').Page & Arrangement & {side: number}} Plan  side: how wide the curtains at both ends are
 */

const TOP = 32; // of what hangs below the links
const LEDGE = 4;
/** Of the curtains beside a heading on a phone, where there is little room. */
export const PHONE_CURTAIN = 5;
const BIG_CURTAIN = 26;
const SCREEN = { y: 9, least: 72, most: 136 };
const THROW = 100; // from the projector to a far screen, at least
const SEATS = { near: { width: 15, height: 10 }, far: { width: 5, height: 4 }, small: { width: 11, height: 6 } };

/** @returns {Plan} */
export function planHall(page) {
  const gutter = page.quiet[0]?.x ?? 8; // the brand is the first
  const side = page.isWide ? Math.min(BIG_CURTAIN, gutter - 3) : 0;
  return { ...page, side, ...arrange({ ...page, side }) };
}

/** @returns {Arrangement} */
function arrange(page) {
  if (page.isSlim) return { pelmet: pelmetOver(page) };
  if (page.board) return page.board.x > 100 ? besideBoard(page) : { pelmet: pelmetOver(page) };
  return (page.isWide && screenAfterWords(page)) || titleOnScreen(page);
}

const pelmetOver = ({ width, isWide }) => ({ x: 0, y: isWide ? TOP : TOP - 1, width, deep: isWide ? 12 : 10, bow: 24 });

/** On "Tonight" the card is the screen, so the projector stands to its left and looks at it. The seats are before it. */
function besideBoard({ width, foot, side, board }) {
  const ledge = foot - LEDGE;
  const middle = (board.x + board.right) / 2;
  const seats = [
    { x: side + 8, right: width - side - 8, y: board.bottom + 9, width: 11, height: 9, light: { x: middle, reach: 90 } },
    { x: side + 2, right: width - side - 2, y: ledge - SEATS.near.height, ...SEATS.near, light: { x: middle, reach: 130 } },
  ];
  const x = board.x - PROJECTOR.width - 48;
  if (x < side + 4) return { ledge, seats };
  const y = Math.round(board.y + (board.bottom - board.y) * 0.4) - 37;
  return { ledge, seats, projector: { x, y, looksRight: true }, target: { x: board.x, top: y + 2, bottom: y + 74 } };
}

/** On a wide page: the heading, the projector, and far away the screen it shines on. null when there is no room for that */
function screenAfterWords({ width, foot, side, words, buttons, search, quiet }) {
  const ledge = foot - LEDGE;
  const from = Math.max(...words.map((area) => area.right)) + 14;
  const linksEnd = Math.max(...quiet.filter((area) => area.bottom < TOP).map((area) => area.right));
  const least = Math.max(from + THROW, linksEnd + 22);
  const end = Math.min(width - side - 14, buttons?.x ?? width, search?.x ?? width) - 18;
  const wide = Math.min(SCREEN.most, end - least);
  const high = Math.min(ledge - 30, Math.round(wide * 0.5));
  if (wide < SCREEN.least || high < 36) return null;

  const x = Math.round(Math.max(least, Math.min(end - wide, width / 2 - wide / 2)));
  const middle = x + wide / 2;
  const y = ledge - SEATS.near.height + 1;
  const isUnderWords = Math.max(...words.map((area) => area.bottom)) < y - 2;
  return {
    ledge,
    farScreen: { x, y: SCREEN.y, width: wide, height: high },
    projector: { x: Math.max(from, x - 150), y: ledge - PROJECTOR.height, looksRight: true },
    target: { x, top: SCREEN.y, bottom: SCREEN.y + high },
    seats: [
      { x: x - 18, right: x + wide + 18, y: SCREEN.y + high + 9, ...SEATS.far, color: DARK, light: { x: middle, reach: 60 } },
      { x: isUnderWords ? side + 2 : from - 6, right: width - side - 2, y, ...SEATS.near, light: { x: middle, reach: 130 } },
    ],
  };
}

/** Everywhere else the heading itself stands on the screen, and the projector right in front of it. */
function titleOnScreen({ width, foot, isWide, side, words, buttons }) {
  if (!words.length) return {};
  const last = words.at(-1);
  const isOverButtons = buttons !== null && buttons.y >= last.bottom - 4;
  const ledge = isOverButtons ? buttons.y - 5 : foot - LEDGE;
  const edge = side || PHONE_CURTAIN;
  const screen = { x: edge - 1, y: TOP, width: width - 2 * edge + 2, height: ledge - TOP };
  const end = buttons && !isOverButtons ? buttons.x - 12 : width;
  const projector = projectorBeside(words, { end, ledge, isWide });
  return {
    ledge,
    desk: isOverButtons ? buttons.bottom + 6 : null,
    titleScreen: screen,
    projector,
    target: projector && { x: screen.x, top: TOP, bottom: ledge },
    seats: isOverButtons ? [{ x: edge, right: width - edge, y: ledge - 6, ...SEATS.small, color: DARK }] : [],
    pelmet: { x: 0, y: TOP, width, deep: 10, bow: 24 },
  };
}

/** On a phone its back may be outside of the window; its lens and one reel are enough. */
function projectorBeside(words, { end, ledge, isWide }) {
  const y = ledge - PROJECTOR.height;
  if (y < TOP - 8) return null;
  const beside = words.filter((area) => area.bottom > y + 6).map((area) => area.right + 4);
  const x = Math.max(end - PROJECTOR.width - (isWide ? 46 : 1), ...beside);
  return end - x >= (isWide ? PROJECTOR.width : 28) ? { x, y, looksRight: false } : null;
}
