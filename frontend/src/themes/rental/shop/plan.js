import { THINGS } from './things.js';

/**
 * Decides where everything in the shop goes, without drawing anything.
 * @typedef {{x: number, y: number, width: number, height: number}} Box
 * @typedef {object} Arrangement
 * @property {number} [panelsFrom]  from this x on, the wall has wooden panels
 * @property {number} [rail]        a rail along the wall at this y: only above it there is light, because words are below
 * @property {Box} [window]
 * @property {Box[]} [shelves]
 * @property {{x: number, width: number}} [tapes]  that stand on the counter
 * @property {{kind: keyof THINGS, x: number}[]} [things]
 * @property {{x: number, y?: number}[]} [lamps]  y: its top, when it hangs lower than the others
 *
 * @typedef {import('../../pixel/page.js').Page & {
 *   counter: number, panelsFrom: number|null, rail: number|null, window: Box|null, shelves: Box[],
 *   tapes: {x: number, width: number}|null, things: {kind: keyof THINGS, x: number}[], lamps: import('./lampLight.js').Lamp[]
 * }} Plan  counter: the y of its top
 */

/** The beam along the ceiling. Above it are the links at the top of the page. */
export const BEAM = 32;
const TOP = BEAM + 7; // of what hangs at the wall
const LAMP_TOP = BEAM + 4;
const EDGE = 8; // to the sides of the window, on a phone
const SHELF = { least: 64, most: 120 };
const WINDOW = { least: 40, most: 170, high: 48 };

/** @returns {Plan} */
export function planShop(page) {
  const counter = counterOf(page);
  const { lamps = [], ...arrangement } = arrange(page, counter);
  const end = arrangement.rail ?? counter;
  const hung = lamps.map(({ x, y = LAMP_TOP }) => ({ x, y, reach: end - y - 4, spread: 1 }));
  return { ...page, counter, panelsFrom: null, rail: null, window: null, shelves: [], tapes: null, things: [], ...arrangement, lamps: hung };
}

function counterOf({ foot, isSlim, board, buttons, words }) {
  if (isSlim) return foot - 8;
  if (board) return foot - 26;
  const under = Math.max(...words.map((area) => area.bottom));
  if (buttons) return buttons.y > under ? buttons.y - 6 : Math.max(buttons.bottom, under + 2);
  return Math.min(under + 7, foot - 6);
}

/** @returns {Arrangement} */
function arrange(page, counter) {
  if (page.isSlim) return page.isWide ? aboveTitle(page) : {};
  if (page.board?.x > 100) return besideBoard(page, counter);
  if (page.board) return aroundWords(page, (page.words.at(-1)?.bottom ?? 0) + 2); // below the heading there are buttons
  return (page.isWide && besideWords(page, counter)) || aroundWords(page, counter);
}

/** The page of a title: only some tapes on a board, under a lamp. */
function aboveTitle({ width }) {
  const x = Math.round(width * 0.62);
  return { tapes: { x, width: Math.min(110, width - x - 34) } };
}

/** From the words to the right end: a shelf, the window, the set, and more shelves as long as there is room. null: there is none */
function besideWords({ width, words, buttons }, counter) {
  const from = Math.max(...words.map((area) => area.right)) + 12;
  const end = buttons && buttons.y < words.at(-1).bottom ? buttons.x - 14 : width - 34;
  const [free, high] = [end - from, counter - TOP - 5];
  if (free < 60 || high < 22) return null;
  const shelves = [];
  const things = [];
  let x = from + 12;
  const addShelf = (wide) => {
    shelves.push({ x, y: TOP, width: wide, height: high + 1 });
    x += wide + 16;
  };
  if (free > 260) addShelf(clamp(free * 0.24, SHELF));
  const window = { x, y: TOP, width: clamp(end - x - 46, WINDOW), height: Math.min(high - 3, WINDOW.high) };
  x += window.width + 14;
  for (const kind of ['set', 'returns']) {
    if (x + THINGS[kind].width > end) break;
    things.push({ kind, x });
    x += THINGS[kind].width + 10;
  }
  while (end - x >= SHELF.least) addShelf(Math.min(end - x, SHELF.most));
  return { panelsFrom: from, window, shelves, things, lamps: things.slice(0, 1).map(overThing) };
}

/** On "Tonight" the card hangs in the middle: a high shelf to its left, and the window and the set to its right. */
function besideBoard({ width, board }, counter) {
  const room = board.x - 30;
  const shelf = { x: board.x - 16 - Math.min(room, SHELF.most), y: TOP + 10, width: Math.min(room, SHELF.most), height: counter - TOP - 10 };
  const x = board.right + 24;
  const window = { x: x + 32, y: TOP + 14, width: Math.min(width - x - 46, 150), height: clamp(counter - TOP - 100, { least: 60, most: 130 }) };
  const things = [{ kind: 'set', x }, { kind: 'returns', x: x + 42 }].filter((thing) => thing.x + 30 < width);
  return { panelsFrom: 0, window, shelves: [shelf], things, lamps: [{ ...overThing(things[0]), y: counter - 72 }] };
}

/** On a small screen: the window above the heading, or beside it when there is no room above. */
function aroundWords({ width, words, buttons }, counter) {
  const first = words[0];
  if (!first) return {};
  const last = words.at(-1);
  const hasRoomAbove = first.y - TOP > 24;
  const rail = hasRoomAbove ? first.y - 5 : null;
  const longer = words.find((area) => area.right > first.right + 24); // a line below the heading: the window ends above it
  const beside = longer ? words.slice(0, words.indexOf(longer)) : words;
  const from = hasRoomAbove ? Math.round(width * 0.46) : Math.max(...beside.map((area) => area.right)) + 12;
  const x = Math.max(from, width - EDGE - WINDOW.most);
  const window = { x, y: TOP, width: width - EDGE - x, height: (rail ?? longer?.y ?? counter) - TOP - 6 };
  const set = { kind: 'set', x: width - EDGE - THINGS.set.width };
  const canStand = buttons?.y > last.bottom && set.x > last.right + 6 && counter - THINGS.set.height > (rail ?? window.y + window.height);
  return {
    rail,
    window: window.width >= WINDOW.least && window.height >= 16 ? window : null,
    things: canStand ? [set] : [],
    lamps: hasRoomAbove ? [{ x: Math.round(width * 0.24) }] : [],
  };
}

const overThing = ({ kind, x }) => ({ x: x + (THINGS[kind].width >> 1) });
const clamp = (value, { least, most }) => Math.round(Math.max(least, Math.min(most, value)));
