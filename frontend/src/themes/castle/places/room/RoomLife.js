import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { SHOW_SECRET_MOVE, SOMEBODY_LOOKS } from '../../dracula/events.js';
import { inviteDracula, inviteHisShadow } from '../../dracula/inviteDracula.js';
import { bodyAt } from '../../dracula/size.js';
import { inWindow } from '../../scene/inWindow.js';
import { passingBats } from '../../scene/passingBats.js';
import { Curtains } from './Curtains.js';
import { paintFloor } from './floor.js';
import { drawFire } from './hearth.js';
import { velvetCurtains } from './velvet.js';

const NEAR_SHADOW = 30; // so near the light falls on it
const STRENGTH = 0.02; // of a hand that brushes past a curtain

/**
 * What lives in Dracula's room. Touch him, and he shows his secret move. Touch the window and the curtains open or close,
 * and with them the moonlight on the floor. His shadow on the wall is there day and night, and moves when nobody looks.
 */
export class RoomLife {
  #dracula;
  #inviteShadow;
  #shadow = null; // comes only where the wall has room for it
  #curtains;
  #drawCurtains = velvetCurtains();
  #drawBats = passingBats();
  #floor = document.createElement('canvas');
  #floorIs = ''; // what the picture of the floor shows
  #plan = null;
  #light = null;
  #stops;

  /** @param {import('../places.js').Company} company */
  constructor({ visitor, hours, isSeen, redraw, repaint }) {
    this.#curtains = new Curtains(redraw);
    this.#dracula = inviteDracula({ isSeen: () => Boolean(this.#plan?.dracula) && isSeen(), redraw });
    this.#inviteShadow = () => inviteHisShadow({ isSeen: () => Boolean(this.#plan?.shadow) && isSeen(), redraw });
    this.#stops = [visitor.follow((light) => this.#follow(light)), hours.follow(repaint)];
  }

  draw(pen, plan, frame) {
    this.#plan = plan;
    this.#drawOutside(pen, plan, frame);
    if (plan.shadow) (this.#shadow ??= this.#inviteShadow()).draw(pen, plan.shadow);
    if (plan.hearth) drawFire(pen, plan.hearth, frame);
    this.#drawFloor(pen, plan);
    this.#drawCurtains(pen, plan, this.#curtains);
    if (plan.dracula) this.#dracula.draw(pen, plan.dracula);
  }

  /** He stands before the window, so a touch reaches him first. */
  touchables({ window, curtain, wall, dracula }) {
    const all = { x: window.x - curtain.reach, y: window.top, right: window.x + curtain.reach, bottom: wall };
    return dracula ? [bodyAt(dracula), all] : [all];
  }

  touch({ dracula }, which) {
    if (dracula && which === 0) this.#dracula.tell(SHOW_SECRET_MOVE);
    else this.#curtains.pull();
  }

  end() {
    this.#stops.forEach((stop) => stop());
    this.#curtains.end();
    this.#dracula.end();
    this.#shadow?.end();
  }

  /** They fly past outside, so only the window shows them. */
  #drawOutside(pen, { window, moon }, frame) {
    pen.save();
    pen.beginPath();
    pen.rect(window.x - window.half, window.top + 12, window.half * 2 + 1, window.bottom - window.top - 12);
    pen.clip();
    this.#drawBats(pen, { moon }, frame);
    pen.restore();
  }

  /** Painted again only when the curtains let in another light. */
  #drawFloor(pen, plan) {
    const opening = Math.round(Math.max(0, Math.min(1, this.#curtains.openingAt('left', 1))) * 24) / 24;
    const shows = `${plan.width} ${plan.wall} ${plan.foot} ${plan.window.x} ${opening} ${Boolean(plan.dracula)}`;
    if (shows !== this.#floorIs) {
      const sheet = new PixelSheet(plan.width, plan.foot - plan.wall);
      paintFloor(sheet, plan, opening);
      sheet.showOn(this.#floor);
      this.#floorIs = shows;
    }
    pen.drawImage(this.#floor, 0, plan.wall);
  }

  #follow(light) {
    const plan = this.#plan;
    if (!plan) return;
    const before = this.#light;
    this.#light = light;
    if (before && light) this.#brushCurtains(plan, before, light);
    if (light && plan.shadow && isOn(inWindow(bodyAt(plan.shadow)), light)) this.#shadow?.tell(SOMEBODY_LOOKS);
  }

  #brushCurtains({ window, curtain }, before, light) {
    const { y, bottom } = inWindow({ y: window.top, bottom: curtain.bottom });
    if (light.y < y || light.y > bottom) return;
    const push = Math.max(-1, Math.min(1, (light.x - before.x) / 8)) * STRENGTH;
    if (Math.abs(push) < STRENGTH / 3) return;
    const fromMiddle = light.x - window.x;
    if (Math.abs(fromMiddle) > curtain.reach || Math.abs(fromMiddle) < curtain.reach - curtain.open - 6) return;
    this.#curtains.brush(fromMiddle < 0 ? 'left' : 'right', push);
  }
}

const isOn = ({ x, y, right, bottom }, light) =>
  light.x > x - NEAR_SHADOW && light.x < right + NEAR_SHADOW && light.y > y - NEAR_SHADOW && light.y < bottom + NEAR_SHADOW;
