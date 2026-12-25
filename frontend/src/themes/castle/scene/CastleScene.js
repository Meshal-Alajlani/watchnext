import { openBackdrop } from '../../pixel/backdrop.js';
import { followPresses } from '../../pixel/presses.js';
import { openScene } from '../../pixel/scene.js';
import { placeHere } from '../places/places.js';
import { inWindow } from './inWindow.js';
import { paintNight } from './night.js';
import { walkInto } from './walk.js';

const FRAMES_PER_SECOND = 4;
const SIZES = { belowBoard: 30, belowButtons: 14, belowField: 10, roomForAll: 380 };

/**
 * The scene behind the top of every page: the night with its moon, and before it the part of the castle that belongs to
 * the page. The moon stays where it is, and the visitor walks from place to place under it.
 */
export class CastleScene {
  #night = document.createElement('canvas');
  #far = document.createElement('canvas');
  #near = document.createElement('canvas');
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
   * @param {import('../light/Visitor.js').Visitor} visitor
   * @param {import('../../../services/events/Tally.js').Tally} tally
   */
  constructor(visitor, tally) {
    this.#company = { visitor, tally, redraw: () => this.#air.paint(), repaint: () => this.#repaintSoon() };
    this.#backdrop = openBackdrop({
      layers: [{ canvas: this.#night, stays: 0.2 }, { canvas: this.#far, stays: 0.09 }, { canvas: this.#near }],
      sizes: SIZES,
      sceneName: () => placeHere().step,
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
    this.#stopPresses = followPresses(touchables, () => this.#life.touch(this.#plan));
  }

  end() {
    cancelAnimationFrame(this.#waiting);
    this.#stopPresses();
    this.#life?.end();
    this.#air.end();
    this.#backdrop.end();
  }

  /** Another page, or the same one in another size. */
  #show(page) {
    const { step, place } = placeHere();
    const steps = this.#step === null ? 0 : step - this.#step;
    this.#step = step;
    if (place !== this.#place) this.#enter(place);
    this.#page = page;
    this.#paint(page);
    walkInto([this.#far, this.#air.canvas, this.#near], steps);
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
    paintNight(this.#plan).showOn(this.#night);
    this.#place.paintFar(this.#plan).showOn(this.#far);
    this.#place.paintNear(this.#plan).showOn(this.#near);
    this.#air.paint();
  }
}
