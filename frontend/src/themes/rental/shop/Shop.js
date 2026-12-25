import { openBackdrop } from '../../pixel/backdrop.js';
import { brushOn } from '../../pixel/brush.js';
import { wantsCalm } from '../../pixel/calm.js';
import { inSteps } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { planShop } from './plan.js';
import { drawRain } from './rain.js';
import { paintRoom } from './room.js';
import { glassOf } from './shopWindow.js';
import { paintStreet } from './street.js';

const FRAMES_PER_SECOND = 6;
const SIZES = { belowBoard: 36, belowButtons: 17, roomForAll: Infinity };
const BEHIND = 12; // the street goes on above the window, because it moves when the page scrolls

/** The shop behind the top of every page. Only the rain outside its window moves, on a canvas of its own. */
export class Shop {
  #street = document.createElement('canvas');
  #room = document.createElement('canvas');
  #plan = null;
  #areLampsOn = true;
  #backdrop;
  #rain;

  constructor() {
    this.#backdrop = openBackdrop({
      layers: [{ canvas: this.#street, stays: 0.1 }, { canvas: this.#room }],
      sizes: SIZES,
      paint: (page) => this.#paint(page),
    });
    this.#rain = openScene({
      host: this.#backdrop.stage,
      height: () => this.#plan?.foot ?? 0,
      fps: FRAMES_PER_SECOND,
      draw: (pen, width, height, frame) => this.#plan?.window && drawRain(pen, glassOf(this.#plan.window), frame),
    });
    this.#street.after(this.#rain.canvas);
  }

  /** Where the lamps are in the window of the browser, in our pixels. */
  get lamps() {
    const scrolled = window.scrollY / 2;
    return (this.#plan?.lamps ?? []).map(({ x, y }) => ({ x, y: y - scrolled }));
  }

  /** On or off. A lamp that goes on flickers once. */
  switchLamps() {
    this.#areLampsOn = !this.#areLampsOn;
    const pictures = this.#areLampsOn && !wantsCalm() ? [true, false, true] : [this.#areLampsOn];
    inSteps(pictures.map((areOn) => () => this.#showRoom(areOn)), 60);
  }

  end() {
    this.#rain.end();
    this.#backdrop.end();
  }

  #paint(page) {
    this.#plan = planShop(page);
    this.#paintStreet();
    this.#showRoom(this.#areLampsOn);
    this.#rain.paint();
  }

  #paintStreet() {
    const { width, foot, window: shopWindow } = this.#plan;
    const sheet = new PixelSheet(width, foot);
    if (shopWindow) {
      const glass = glassOf(shopWindow);
      paintStreet(brushOn(sheet), { ...glass, y: glass.y - BEHIND, height: glass.height + BEHIND });
    }
    sheet.showOn(this.#street);
  }

  #showRoom(areLampsOn) {
    paintRoom(this.#plan, areLampsOn).showOn(this.#room);
  }
}
