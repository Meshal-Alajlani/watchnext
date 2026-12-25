// What a place of the castle is. Which page shows which one is up to the Walk of each theme.

/**
 * A part of the castle. Strategy pattern: CastleScene shows one of them and knows nothing about what is in it, so a new
 * place is a new folder and one line in a theme's Walk.
 * @typedef {object} Place
 * @property {string} [name]  for a place whose styles make room for it, see data-place
 * @property {(page: import('../../pixel/page.js').Page, company: Company) => Plan} plan  decides where everything goes, without drawing it
 * @property {(plan: Plan) => import('../../pixel/PixelSheet.js').PixelSheet} [paintSky]  without it: the night with its moon
 * @property {(plan: Plan) => import('../../pixel/PixelSheet.js').PixelSheet} paintFar   what is farther away, before the sky
 * @property {(plan: Plan) => import('../../pixel/PixelSheet.js').PixelSheet} paintNear  what stands in front
 * @property {(company: Company) => Life} live  brings it to life
 * @property {import('../rooms/between.js').Between} between  what lies between two rows of the page
 * @property {import('../light/walls/hidden.js').Wall} wall  what the candle shows behind the rows
 */
/** @typedef {import('../../pixel/page.js').Page & {wall: number, moon: import('../scene/moon.js').Moon}} Plan  wall: the upper edge of what is in front */
/**
 * What moves in a place, between the two pictures, and what answers when it's touched.
 * @typedef {object} Life
 * @property {(pen: CanvasRenderingContext2D, plan: Plan, frame: number) => void} draw
 * @property {(plan: Plan) => import('../../pixel/page.js').Area[]} touchables  where it can be touched
 * @property {(plan: Plan, which: number) => void} touch  which of the touchables it was
 * @property {() => void} end
 */
/**
 * What a place can use from outside.
 * @typedef {object} Company
 * @property {import('../light/Visitor.js').Visitor} visitor
 * @property {import('../../../services/events/Tally.js').Tally} tally
 * @property {import('../CountsHours.js').CountsHours} hours  when the Count is up
 * @property {() => boolean} isSeen  whether the place is in the window right now
 * @property {() => void} redraw   what moves is drawn again
 * @property {() => void} repaint  the whole place is painted again, because something in it changed
 */
export {};
