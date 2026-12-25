import { besideWords } from '../../castle/places/ground.js';
import { hangsToday } from './cloak.js';

/**
 * What every room inside has in common: a carved wall, candles on it, and one thing in the middle that the room is about.
 * @typedef {import('../../castle/places/places.js').Plan & {
 *   middle: number, top: number, half: number, bay: number, bays: number[], freeBays: number[], cloak: {x: number, y: number}|null,
 *   candles: {x: number, y: number}[], lamps: import('../../castle/drawing/light.js').Lamp[]
 * }} HallPlan  middle: where the room's own thing is, half: how far it may reach to each side, top: how far up. wall: where the wall
 *   meets the floor. bays: the middles of the parts of the wall, bay: how wide one is. freeBays: those with nothing before them, the
 *   nearest to the middle first. candles: the wicks of those on the wall. cloak: where the red one hangs today
 */

const LINKS = 29; // so far down reach the links at the top
export const CEILING = LINKS;
const BAY = { wide: 62, narrow: 50 };
const CANDLE = { high: 27, slim: 8 }; // over the floor
const REACH = 58; // of its light
const HEART = 20; // so much of a room's thing never touches the words, even on the smallest phone

/**
 * @param {import('../../pixel/page.js').Page} page
 * @param {{name: string, half: {wide: number, narrow: number}, heart?: number}} room
 * @returns {HallPlan}
 */
export function planHall(page, room) {
  const { width, isWide, foot, field, board } = page;
  const isSlim = page.isSlim && !field && !board;
  const half = isWide ? room.half.wide : room.half.narrow;
  const wall = floorOf({ ...page, isSlim });
  const { middle, top } = placeOfThing(page, half, room.heart ?? HEART);
  const bay = isWide ? BAY.wide : BAY.narrow;
  const bays = [];
  for (let x = middle - Math.ceil(middle / bay) * bay; x < width + bay; x += bay) bays.push(x);

  const isFree = isSlim ? () => true : freeOn(page, { middle, half });
  const freeBays = isSlim || !isWide ? [] : bays.filter((x) => isFree(x, 14)).sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  const cloakBay = hangsToday(room.name) ? freeBays.find((x) => x > middle) : undefined;
  const pillars = (isWide || isSlim) && !board && !field ? bays.map((x) => x + bay / 2).filter((x) => Math.round((x - middle) / bay - 0.5) % 2 === 0) : [];
  const candles = pillars.filter((x) => isFree(x, 6)).map((x) => ({ x, y: wall - (isSlim ? CANDLE.slim : CANDLE.high) }));
  return {
    ...page, isSlim, foot, wall, middle, top, half, bay, bays, candles,
    moon: { x: middle, y: 0, radius: 0 },
    freeBays: freeBays.filter((x) => x !== cloakBay),
    cloak: cloakBay === undefined ? null : { x: cloakBay, y: wall + 2 },
    lamps: candles.map(({ x, y }) => ({ x, y: y - 2, reach: isSlim ? 34 : REACH })),
  };
}

function floorOf({ foot, words, board, field, isSlim }) {
  if (isSlim) return foot - 7;
  if (board) return foot - 14;
  if (field) return field.y - 4;
  return Math.min(Math.max(0, ...words.map((area) => area.bottom)) + 5, foot - 7);
}

/** Beside the words, and also beside the links when there is room: then it can be higher. On a phone it's at the right edge. */
function placeOfThing(page, half, heart) {
  const { width, isWide, quiet, board } = page;
  if (board) return { middle: (board.x + board.right) >> 1, top: LINKS + 2 };
  if (!isWide) return { middle: Math.max(width - half - 1, besideWords(page) + heart), top: LINKS + 2 };
  const right = (areas) => Math.max(0, ...areas.map((area) => area.right)) + half + 6;
  const beside = Math.max(width >> 1, right(quiet));
  if (beside + half < width * 0.72) return { middle: beside, top: 6 };
  return { middle: Math.min(Math.max(width >> 1, besideWords(page) + half + 6), width - half - 2), top: LINKS + 2 };
}

/** Not behind words or buttons, and not where the room's own thing is. */
function freeOn(page, { middle, half }) {
  const { width, board } = page;
  const from = board ? 0 : besideWords(page);
  const buttons = document.querySelector('.Home__shortcuts')?.getBoundingClientRect();
  const covered = [
    { x: middle - half, right: middle + half },
    ...(board ? [board] : []),
    ...(buttons && !page.buttons ? [{ x: buttons.left / 2, right: buttons.right / 2 }] : []),
  ];
  return (x, needs) => x > from + needs && x < width - needs && !covered.some((area) => x + needs > area.x && x - needs < area.right);
}
