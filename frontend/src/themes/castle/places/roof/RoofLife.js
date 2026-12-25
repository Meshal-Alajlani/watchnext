import { wantsCalm } from '../../../pixel/calm.js';
import { dab } from '../../../pixel/effect.js';
import { inWindow } from '../../scene/inWindow.js';
import { mistOver } from '../../scene/mist.js';
import { passingBats } from '../../scene/passingBats.js';
import { flyAway, flyBack } from './flight.js';
import { GARGOYLE, gargoyleSprites } from './gargoyle.js';
import { drawSmoke } from './smoke.js';

const NEAR = 70; // how near the visitor's light has to be to wake it
const AWAY = 7000; // milliseconds
const PASSES = { every: 31, for: 3 }; // frames: somebody walks past a window

/** The gargoyle is only stone, until the light comes near: then it looks there. Whoever touches it sees it fly off. */
export class RoofLife {
  #company;
  #drawMist = mistOver();
  #drawBats = passingBats();
  #sprites = gargoyleSprites({ stone: '#0c070f', fold: '#33213b' });
  #plan = null;
  #isAwake = false;
  #side = 'left';
  #isAway = false;
  #timer = 0;
  #stops;

  /** @param {import('../places.js').Company} company */
  constructor(company) {
    this.#company = company;
    this.#stops = [company.tally.follow(company.repaint), company.visitor.follow((light) => this.#lookAt(light))];
  }

  draw(pen, plan, frame) {
    this.#plan = plan;
    this.#drawBats(pen, plan, frame);
    this.#drawPasser(pen, plan, frame);
    this.#drawMist(pen, plan, frame);
    plan.smoke.forEach((chimney, i) => drawSmoke(pen, chimney, frame + i * 13));
    if (this.#isAway) return;
    const { x, y } = this.#corner;
    pen.drawImage(this.#sprites[this.#side][this.#isAwake ? 'awake' : 'asleep'], x, y);
  }

  touchables() {
    const { x, y } = this.#corner;
    return [{ x: x - 4, y: y - 4, right: x + GARGOYLE.width + 4, bottom: y + GARGOYLE.height + 6 }];
  }

  touch() {
    if (this.#isAway || wantsCalm()) return;
    this.#isAway = true;
    flyAway(this.#placeInWindow);
    this.#company.redraw();
    this.#timer = setTimeout(() => {
      const lasts = flyBack(this.#placeInWindow);
      this.#timer = setTimeout(() => {
        this.#isAway = false;
        this.#company.redraw();
      }, lasts);
    }, AWAY);
  }

  end() {
    clearTimeout(this.#timer);
    this.#stops.forEach((stop) => stop());
  }

  get #corner() {
    const { x, y } = this.#plan.perch;
    return { x: x - (GARGOYLE.width >> 1), y: y - GARGOYLE.height + 1 };
  }

  get #placeInWindow() {
    const { x, y } = this.#plan.perch;
    return inWindow({ x, y: y - (GARGOYLE.height >> 1), right: x, bottom: y });
  }

  #lookAt(light) {
    if (!this.#plan) return;
    const { x, y } = this.#placeInWindow;
    const isAwake = light !== null && Math.hypot(light.x - x, light.y - y) < NEAR;
    const side = !isAwake || Math.abs(light.x - x) < 8 ? this.#side : light.x < x ? 'left' : 'right';
    if (isAwake === this.#isAwake && side === this.#side) return;
    [this.#isAwake, this.#side] = [isAwake, side];
    this.#company.redraw();
  }

  #drawPasser(pen, { windows, lit }, frame) {
    const many = Math.min(lit, windows.length);
    if (many === 0 || frame % PASSES.every >= PASSES.for) return;
    const { x, y, isNear } = windows[(Math.floor(frame / PASSES.every) * 7) % many];
    dab(pen, '#1d0f12', x, y, isNear ? 2 : 1, isNear ? 3 : 2);
  }
}
