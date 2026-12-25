import { countAsBats } from '../../moves/bats.js';
import { inWindow } from '../../scene/inWindow.js';
import { mistOver } from '../../scene/mist.js';
import { passingBats } from '../../scene/passingBats.js';
import { countSprites, drawFarCount, drawNearCount, FAR_COUNT } from './count.js';

const BLINKS_EVERY = 23; // frames
const AWAY = 1300; // milliseconds
const TOUCH = 4; // so much around him counts too

/** The Count looks where the visitor's light is. Whoever touches him sees him turn into bats, and stand somewhere else. */
export class CountLife {
  #company;
  #sprites = countSprites();
  #drawMist = mistOver();
  #drawBats = passingBats();
  #plan = null;
  #perch = 0;
  #isAway = false;
  #look = 0;
  #stopFollowing;
  #timers = [];

  /** @param {import('../places.js').Company} company */
  constructor(company) {
    this.#company = company;
    this.#stopFollowing = company.visitor.follow(() => this.#lookAtLight());
  }

  draw(pen, plan, frame) {
    if (plan !== this.#plan) [this.#plan, this.#perch] = [plan, 0];
    if (!plan.isSlim) this.#drawBats(pen, plan, frame);
    this.#drawMist(pen, plan, frame);
    this.#drawCount(pen, plan, frame);
  }

  touchables() {
    const area = this.#area;
    return area ? [{ x: area.x - TOUCH, y: area.y - TOUCH, right: area.right + TOUCH, bottom: area.bottom + TOUCH }] : [];
  }

  touch() {
    this.#flyOff(true);
    this.#isAway = true;
    this.#company.redraw();
    this.#timers = [setTimeout(() => this.#comeBack(), AWAY), setTimeout(() => this.#flyOff(false), AWAY + 20)];
  }

  end() {
    this.#stopFollowing();
    this.#timers.forEach(clearTimeout);
  }

  /** Where he stands in the scene. null when he isn't there, or when he holds the card. */
  get #area() {
    if (this.#isAway || this.#plan?.count !== 'far' || !this.#plan.perches.length) return null;
    const { x, y } = this.#plan.perches[this.#perch];
    const { width, height } = FAR_COUNT;
    const left = x - (width >> 1);
    return { x: left, y: y - height, right: left + width, bottom: y };
  }

  #comeBack() {
    this.#isAway = false;
    this.#perch = (this.#perch + 1) % Math.max(1, this.#plan.perches.length);
    this.#company.redraw();
  }

  #flyOff(isLeaving) {
    const area = this.#area && inWindow(this.#area);
    if (area) countAsBats({ x: area.x, y: area.y, width: area.right - area.x, height: area.bottom - area.y }, isLeaving);
  }

  #drawCount(pen, { count, board, moon, perches }, frame) {
    const mood = { frame, look: this.#look, areEyesOpen: frame % BLINKS_EVERY !== BLINKS_EVERY - 1 };
    if (count === 'near') drawNearCount(pen, this.#sprites, { x: moon.x, y: board.y }, mood);
    if (count === 'far' && !this.#isAway && perches.length) drawFarCount(pen, this.#sprites, perches[this.#perch], mood);
  }

  #lookAtLight() {
    if (!this.#plan?.count) return;
    const { place } = this.#company.visitor;
    const x = this.#plan.count === 'near' ? this.#plan.moon.x : (this.#plan.perches[this.#perch]?.x ?? 0);
    const look = !place || Math.abs(place.x - x) < 14 ? 0 : Math.sign(place.x - x);
    if (look === this.#look) return;
    this.#look = look;
    this.#company.redraw();
  }
}
