import { wantsCalm } from '../../../pixel/calm.js';
import { dab } from '../../../pixel/effect.js';
import { FLAME, BLOOD } from '../../colors.js';
import { drawFlame, drawHalo } from '../../drawing/flame.js';
import { BOTTLE } from './bottle.js';
import { followSaved } from './savedTitles.js';

const GLINT = { step: 45, speed: 11, wide: 14 }; // milliseconds, and pixels in each of them
const DRIPS_EVERY = 38; // frames

/** The candle, and a barrel that drips now and then. Whoever touches the bottles sees a glint run along them. */
export class CellarLife {
  #redraw;
  #glint = null; // where it is
  #timer = 0;
  #stopFollowing;

  /** @param {import('../places.js').Company} company */
  constructor({ redraw, repaint }) {
    this.#redraw = redraw;
    this.#stopFollowing = followSaved(repaint);
  }

  draw(pen, { candle, bottles, barrels }, frame) {
    dab(pen, FLAME.wax, candle.x - 1, candle.y, 3, 7);
    dab(pen, FLAME.waxShade, candle.x + 1, candle.y + 1, 1, 6);
    drawHalo(pen, candle.x, candle.y - 3, 9, ['#6b3a22', '#3d2019']);
    drawFlame(pen, candle.x, candle.y, frame);
    if (barrels.length) drawDrip(pen, barrels[1], frame % DRIPS_EVERY);
    if (this.#glint !== null) bottles.filter((bottle) => bottle.isChosen).forEach((bottle) => this.#drawGlint(pen, bottle));
  }

  touchables({ racks }) {
    return racks.map(({ x, right, top, bottom }) => ({ x, y: top, right, bottom }));
  }

  touch({ racks }) {
    if (this.#glint !== null || wantsCalm()) return;
    this.#glint = racks[0].x - GLINT.wide;
    const end = racks.at(-1).right + GLINT.wide;
    this.#timer = setInterval(() => {
      this.#glint += GLINT.speed * (racks.length > 1 ? 2 : 1);
      if (this.#glint > end) this.#stopGlint();
      this.#redraw();
    }, GLINT.step);
  }

  end() {
    this.#stopGlint();
    this.#stopFollowing();
  }

  #stopGlint() {
    clearInterval(this.#timer);
    this.#glint = null;
  }

  #drawGlint(pen, { x, y }) {
    const behind = this.#glint - x;
    if (behind < 0 || behind > GLINT.wide) return;
    dab(pen, '#fff3d6', x, y + 5, 1, 6);
    dab(pen, '#fff3d6', x + 2, y + 2, 1, 2);
    if (behind < 6) dab(pen, '#fff3d6', x + BOTTLE.width - 2, y + 9, 1, 2);
  }
}

function drawDrip(pen, { x, y, radius }, frame) {
  if (frame < 3) dab(pen, BLOOD.body, x, y + radius - 3 + frame, 1, 1 + (frame & 1));
}
