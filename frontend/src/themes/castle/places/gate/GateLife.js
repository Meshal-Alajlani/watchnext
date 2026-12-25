import { drawHalo } from '../../drawing/flame.js';
import { mistOver } from '../../scene/mist.js';
import { passingBats } from '../../scene/passingBats.js';
import { drawLantern } from './lantern.js';
import { followShows } from './showsOnPage.js';

const GUST = 90; // milliseconds from one lantern to the next
const DARK_FOR = 5; // of these, until a lantern burns again

/** The lanterns at the gate. Whoever touches the gate sends a gust along them: they go out one by one, and come back. */
export class GateLife {
  #company;
  #drawMist = mistOver();
  #drawBats = passingBats();
  #gust = null; // how far it is
  #timer = 0;
  #stopFollowing;

  /** @param {import('../places.js').Company} company */
  constructor(company) {
    this.#company = company;
    this.#stopFollowing = followShows(company.repaint);
  }

  draw(pen, plan, frame) {
    this.#drawBats(pen, plan, frame);
    this.#drawMist(pen, plan, frame);
    const lit = plan.lanterns.map((lantern, i) => lantern.isLit && !this.#isBlownOut(i));
    plan.lanterns.forEach(({ x, y, isBig }, i) => lit[i] && drawHalo(pen, x, y - (isBig ? 5 : 3), isBig ? 13 : 5));
    plan.lanterns.forEach((lantern, i) => drawLantern(pen, lantern, lit[i], frame + i * 3));
  }

  touchables({ gate, pillars, wall }) {
    return [{ x: gate.x, y: gate.top, right: gate.right, bottom: wall }, ...pillars.map(({ x, top }) => ({ x: x - 3, y: top - 14, right: x + 16, bottom: wall }))];
  }

  touch({ lanterns }) {
    if (this.#gust !== null) return;
    this.#gust = 0;
    const blow = () => {
      this.#gust = this.#gust < lanterns.length + DARK_FOR ? this.#gust + 1 : null;
      this.#company.redraw();
      if (this.#gust === null) clearInterval(this.#timer);
    };
    this.#timer = setInterval(blow, GUST);
    blow();
  }

  end() {
    clearInterval(this.#timer);
    this.#stopFollowing();
  }

  #isBlownOut(lantern) {
    return this.#gust !== null && lantern < this.#gust && lantern >= this.#gust - DARK_FOR;
  }
}
