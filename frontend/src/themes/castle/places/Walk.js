/**
 * The way through a castle: which page shows which of its places. Every castle theme has its own, and the rest of the
 * theme only asks where the visitor is.
 */
export class Walk {
  #stops;
  #elsewhere;
  /** Whether the visitor stays where he is, and only sees another place. Without it he walks there. */
  standsStill;

  /**
   * @param {[string, import('./places.js').Place][]} stops  a page and its place, from the left to the right like the tabs.
   *   The order decides which way the visitor walks from one to the next
   * @param {import('./places.js').Place} elsewhere  for every other page, and for who isn't signed in
   * @param {{standsStill?: boolean}} [how]
   */
  constructor(stops, elsewhere, { standsStill = false } = {}) {
    this.standsStill = standsStill;
    this.#stops = stops;
    this.#elsewhere = { step: -1, place: elsewhere };
  }

  /** Every place, each of them once. */
  get places() {
    return [...new Set([this.#elsewhere.place, ...this.#stops.map(([, place]) => place)])];
  }

  /** The place of the page the visitor is on, and how far along the way it is. */
  here() {
    const path = window.location.pathname.slice(import.meta.env.BASE_URL.length - 1).replace(/(.)\/$/, '$1');
    const step = this.#stops.findIndex(([page]) => page === path);
    const isGuest = Boolean(document.querySelector('.Home__welcome'));
    return step >= 0 && !isGuest ? { step, place: this.#stops[step][1] } : this.#elsewhere;
  }
}
