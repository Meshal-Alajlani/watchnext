// Where things are on the page, in our pixels. A theme draws its scene around them: nothing may lie behind words.

/** @typedef {{x: number, y: number, right: number, bottom: number}} Area */

/**
 * @typedef {object} Page
 * @property {number} width
 * @property {boolean} isWide
 * @property {boolean} isSlim   no big heading at the top, so only a strip of landscape
 * @property {number} foot      where the scene ends and the page's own ground begins
 * @property {Area[]} words     the heading and what stands beside it
 * @property {Area[]} quiet     these, and the links at the top
 * @property {Area|null} buttons  under the greeting, when they belong to the scene
 * @property {Area|null} search  the field at the top, where there is one
 * @property {Area|null} field  the big one of the search page
 * @property {Area|null} board  the card that is a part of the scene itself, on "Tonight" and where you sign in
 */

/**
 * @typedef {object} Sizes  how much room a theme needs for its scene
 * @property {number} belowBoard
 * @property {number} belowButtons
 * @property {number} [belowField]  only for a theme whose scene goes on behind the big search field
 * @property {number} roomForAll  in a window narrower than this, the buttons under the greeting belong to the scene
 */

export const BOARD = '.Tonight__card, .Login__card';

const WIDE_FROM = 380;
const SLIM_FOOT = { wide: 49, narrow: 41 };

/**
 * @param {Sizes} sizes
 * @returns {Page|null} null while there is no page yet
 */
export function measurePage(sizes) {
  const main = document.querySelector('main');
  if (!main) return null;
  const width = Math.ceil(document.documentElement.clientWidth / 2);
  const isWide = width >= WIDE_FROM;
  const heading = main.querySelector('h1:not(.sr-only)');
  const isSlim = !heading || heading.matches('.Movie__top *, .Home__welcome *');
  const card = main.querySelector(BOARD);
  const board = card && areaOf(card.getBoundingClientRect());
  const shortcuts = width < sizes.roomForAll && main.querySelector('.Home__shortcuts');
  const buttons = shortcuts ? rowOf(shortcuts) : null;
  const subtitle = isSlim ? null : headerOf(heading).querySelector('p');
  const words = isSlim ? [] : [...linesOf(heading), ...(board && subtitle ? linesOf(subtitle) : [])];

  const bigField = main.querySelector('.SearchField__large');
  const field = bigField && areaOf(bigField.getBoundingClientRect());
  const foot = footOf({ isWide, isSlim, heading, subtitle, buttons, board, field }, sizes);
  const search = areasAtTheTop('.NavBar__search')[0] ?? null;
  return { width, isWide, isSlim, foot, words, quiet: [...linksAtTheTop(), ...words], buttons, search, field, board };
}

/** Their row can be wider than they are. */
const rowOf = (row) => ({ ...areaOf(row.getBoundingClientRect()), right: areaOf(row.lastElementChild.getBoundingClientRect()).right });

const headerOf = (heading) => heading.closest('header') ?? heading;

function footOf({ isWide, isSlim, heading, subtitle, buttons, board, field }, { belowBoard, belowButtons, belowField }) {
  if (board) return board.bottom + belowBoard;
  if (field && belowField !== undefined) return field.bottom + belowField;
  if (buttons) return buttons.bottom + belowButtons;
  if (isSlim) return isWide ? SLIM_FOOT.wide : SLIM_FOOT.narrow;
  if (subtitle) return areaOf(subtitle.getBoundingClientRect()).y;
  const header = headerOf(heading);
  const room = header.matches('.Home__greeting') ? 10 : 6;
  return Math.floor((header.getBoundingClientRect().bottom + window.scrollY) / 2) + room;
}

const linksAtTheTop = () => areasAtTheTop('.NavBar__brand, .NavBar__link, .NavBar__searchLink');

/** The bar stays in the window, so what is in it is measured without the scrolling. */
function areasAtTheTop(selector) {
  return [...document.querySelectorAll(selector)]
    .map((link) => link.getBoundingClientRect())
    .filter((rect) => rect.width > 0)
    .map((rect) => areaOf(rect, 0));
}

function linesOf(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  return [...range.getClientRects()].filter((rect) => rect.width > 4).map((rect) => areaOf(rect));
}

/** @returns {Area} */
function areaOf(rect, scrolled = window.scrollY) {
  return {
    x: Math.floor(rect.left / 2),
    y: Math.floor((rect.top + scrolled) / 2),
    right: Math.ceil(rect.right / 2),
    bottom: Math.ceil((rect.bottom + scrolled) / 2),
  };
}

/** Whether a place lies in one of these areas, or up to `room` pixels beside it. */
export const isInside = (areas, x, y, room = 4) =>
  areas.some((area) => x > area.x - room && x < area.right + room && y > area.y - room && y < area.bottom + room);

/** How high something with this slope can be at x before it reaches into the words. */
export function roomAbove({ quiet, foot }, x, slope) {
  const rooms = quiet.map((area) => foot - area.bottom - 2 + slope * Math.max(0, area.x - 4 - x, x - area.right - 4));
  return Math.min(400, ...rooms);
}
