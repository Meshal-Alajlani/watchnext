import { cellar } from './cellar/cellar.js';
import { front } from './front/front.js';
import { garden } from './garden/garden.js';
import { gate } from './gate/gate.js';
import { library } from './library/library.js';

// Which part of the castle is behind the top of which page.

/**
 * A part of the castle. Strategy pattern: CastleScene shows one of them and knows nothing about what is in it, so a new
 * place is a new folder and one line below.
 * @typedef {object} Place
 * @property {(page: import('../../pixel/page.js').Page, company: Company) => Plan} plan  decides where everything goes, without drawing it
 * @property {(plan: Plan) => import('../../pixel/PixelSheet.js').PixelSheet} paintFar   what is farther away, before the sky
 * @property {(plan: Plan) => import('../../pixel/PixelSheet.js').PixelSheet} paintNear  what stands in front
 * @property {(company: Company) => Life} live  brings it to life
 */
/** @typedef {import('../../pixel/page.js').Page & {wall: number, moon: import('../scene/moon.js').Moon}} Plan  wall: the upper edge of what is in front */
/**
 * What moves in a place, between the two pictures, and what answers when it's touched.
 * @typedef {object} Life
 * @property {(pen: CanvasRenderingContext2D, plan: Plan, frame: number) => void} draw
 * @property {(plan: Plan) => import('../../pixel/page.js').Area[]} touchables  where it can be touched
 * @property {(plan: Plan) => void} touch
 * @property {() => void} end
 */
/**
 * What a place can use from outside.
 * @typedef {object} Company
 * @property {import('../light/Visitor.js').Visitor} visitor
 * @property {import('../../../services/events/Tally.js').Tally} tally
 * @property {() => void} redraw   what moves is drawn again
 * @property {() => void} repaint  the whole place is painted again, because something in it changed
 */

/** From the left to the right, like the tabs. The order decides which way the visitor walks from one to the next. */
const WALK = [
  ['/', front],
  ['/tv', gate],
  ['/anime', garden],
  ['/search', library],
  ['/watchlist', cellar],
];

/** The place of the page the visitor is on, and how far along the walk it is. Every other page sees the castle's front. */
export function placeHere() {
  const path = window.location.pathname.slice(import.meta.env.BASE_URL.length - 1).replace(/(.)\/$/, '$1');
  const step = Math.max(0, WALK.findIndex(([page]) => page === path));
  return { step, place: WALK[step][1] };
}
