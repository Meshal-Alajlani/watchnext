import { openBackdrop } from '../../pixel/backdrop.js';
import { followPresses } from '../../pixel/presses.js';
import { openScene } from '../../pixel/scene.js';
import { inWindow } from './inWindow.js';
import { paintNight } from './night.js';
import { walkInto } from './walk.js';

const FRAMES_PER_SECOND = 4;
const SIZES = { belowBoard: 30, belowButtons: 14, belowField: 10, roomForAll: 615 }; // roomForAll is also in styles/rooms.css

/**
 * The scene behind the top of every page: the night with its moon, and before it the part of the castle that belongs to
 * the page. The moon stays where it is, and the visitor walks from place to place under it.
 */
export class CastleScene {
  #night = document.createElement('canvas');
  #far = document.createElement('canvas');
  #near = document.createElement('canvas');
  #walk;
  #company;
  #step = null; // where on the walk the visitor is
  #place = null;
  #life = null;
  #page = null;
  #plan = null;
  #waiting = 0;
  #backdrop;
  #air;
  #stopPresses;

  /**
   * @param {import('../places/Walk.js').Walk} walk
   * @param {import('../light/Visitor.js').Visitor} visitor
   * @param {import('../../../services/events/Tally.js').Tally} tally
   * @param {import('../CountsHours.js').CountsHours} hours
   */
  constructor(walk, visitor, tally, hours) {
    this.#walk = walk;
    this.#company = {
      visitor,
      tally,
      hours,
      isSeen: () => this.#air.isSeen,
      redraw: () => this.#air.paint(),
      repaint: () => this.#repaintSoon(),
    };
    this.#backdrop = openBackdrop({
      layers: [{ canvas: this.#night, stays: 0.2 }, { canvas: this.#far, stays: 0.09 }, { canvas: this.#near }],
      sizes: SIZES,
      sceneName: () => this.#nameOnPage(),
      paint: (page) => this.#show(page),
    });
    this.#air = openScene({
      host: this.#backdrop.stage,
      height: () => this.#plan?.foot ?? 0,
      fps: FRAMES_PER_SECOND,
      draw: (pen, width, height, frame) => this.#plan && this.#life.draw(pen, this.#plan, frame),
    });
    this.#far.after(this.#air.canvas);
    const touchables = () => (this.#plan ? this.#life.touchables(this.#plan).map(inWindow) : []);
    this.#stopPresses = followPresses(touchables, (which) => this.#life.touch(this.#plan, which));
  }

  end() {
    cancelAnimationFrame(this.#waiting);
    this.#stopPresses();
    this.#life?.end();
    this.#air.end();
    this.#backdrop.end();
    delete document.documentElement.dataset.place;
  }

  /** Styles see which place it is, so they can make room for it. Returns what tells one page's scene from another's. */
  #nameOnPage() {
    const { step, place } = this.#walk.here();
    document.documentElement.dataset.place = place.name ?? '';
    return step;
  }

  /** Another page, or the same one in another size. */
  #show(page) {
    const { step, place } = this.#walk.here();
    const steps = this.#step === null ? 0 : step - this.#step;
    this.#step = step;
    if (place !== this.#place) this.#enter(place);
    this.#page = page;
    this.#paint(page);
    if (!this.#walk.standsStill) walkInto([this.#far, this.#air.canvas, this.#near], steps);
  }

  #enter(place) {
    this.#plan = null; // it belongs to the place before
    this.#page = null;
    this.#life?.end();
    this.#place = place;
    this.#life = place.live(this.#company);
  }

  /** Several things may change at once, and are painted together. */
  #repaintSoon() {
    cancelAnimationFrame(this.#waiting);
    this.#waiting = requestAnimationFrame(() => this.#page && this.#paint(this.#page));
  }

  #paint(page) {
    this.#plan = this.#place.plan(page, this.#company);
    (this.#place.paintSky ?? paintNight)(this.#plan).showOn(this.#night);
    this.#place.paintFar(this.#plan).showOn(this.#far);
    this.#place.paintNear(this.#plan).showOn(this.#near);
    this.#air.paint();
  }
}
