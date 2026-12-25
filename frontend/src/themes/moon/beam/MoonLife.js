import { engraved } from '../../castle/rooms/crypt/plate.js';
import { paintNight } from '../../castle/scene/night.js';
import { spriteOf } from '../../pixel/letters.js';
import { NAME, paintOutside } from '../outside/wall.js';
import { shapeOf } from './oval.js';
import { ovalAt } from './places.js';

const LOOKS_FOR = 9000; // milliseconds the moon looks where the visitor sent it

/**
 * The wall, and what the moon shows behind it. Whoever touches the stone sends the light there, and sees the rest of the
 * room. What is in the light can be touched as always.
 */
export class MoonLife {
  #company;
  #inside;
  #life;
  #beam;
  #plan = null;
  #pictures = null;
  #shape = null;
  #room = document.createElement('canvas');
  #name = spriteOf(engraved([...NAME].reverse().join('')), { '#': '#e8bd72' });
  #back = 0;

  /**
   * @param {import('../../castle/places/places.js').Company} company
   * @param {import('../../castle/places/places.js').Place} inside
   * @param {import('./Beam.js').Beam} beam
   */
  constructor(company, inside, beam) {
    this.#company = company;
    this.#inside = inside;
    this.#beam = beam;
    this.#life = inside.live(company);
  }

  draw(pen, plan, frame) {
    if (plan !== this.#plan) this.#prepare(plan);
    pen.drawImage(this.#pictures.wall, 0, 0);
    if (!plan.oval || !this.#beam.oval) return;
    const { x, y, across, up } = this.#beam.oval;
    const [left, top] = [x - across, y - up];
    if (this.#shape?.across !== across || this.#shape.up !== up) this.#shape = { across, up, ...shapeOf({ across, up }) };
    pen.drawImage(this.#drawRoom(plan, left, top, frame), left, top);
    pen.drawImage(this.#shape.edge, left, top);
  }

  touchables(plan) {
    return [...this.#inLight(plan).map(({ area }) => area), { x: 0, y: plan.wall, right: plan.width, bottom: plan.foot }];
  }

  touch(plan, which) {
    const touched = this.#inLight(plan)[which];
    if (touched) this.#life.touch(plan.room, touched.which);
    else if (plan.oval) this.#sendTo(plan, this.#company.visitor.place?.x);
  }

  end() {
    clearTimeout(this.#back);
    this.#beam.rest();
    this.#life.end();
  }

  #prepare(plan) {
    this.#plan = plan;
    this.#pictures = { wall: canvasOf(paintOutside(plan)) };
    if (!plan.oval) return;
    const { paintSky = paintNight, paintFar, paintNear } = this.#inside;
    this.#pictures.room = [paintSky, paintFar, paintNear].map((paint) => canvasOf(paint(plan.room)));
    if (!this.#back) this.#beam.glideTo(plan.oval, this.#company.redraw);
  }

  /** The part of the room that lies in the light. */
  #drawRoom(plan, left, top, frame) {
    const { mask } = this.#shape;
    this.#room.width = mask.width; // this also empties it
    this.#room.height = mask.height;
    const pen = this.#room.getContext('2d');
    const [sky, far, near] = this.#pictures.room;
    pen.translate(-left, -top);
    pen.drawImage(sky, 0, 0);
    pen.drawImage(far, 0, 0);
    this.#life.draw(pen, plan.room, frame);
    pen.drawImage(near, 0, 0);
    if (plan.name) pen.drawImage(this.#name, plan.name.x, plan.name.y);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(mask, 0, 0);
    return this.#room;
  }

  /** What can be touched in the room and is seen. which: its number there */
  #inLight(plan) {
    const { oval } = this.#beam;
    if (!plan.oval || !oval) return [];
    const [left, top, right, bottom] = [oval.x - oval.across, oval.y - oval.up, oval.x + oval.across, oval.y + oval.up];
    return this.#life
      .touchables(plan.room)
      .map((area, which) => ({
        which,
        area: { x: Math.max(left, area.x), y: Math.max(top, area.y), right: Math.min(right, area.right), bottom: Math.min(bottom, area.bottom) },
      }))
      .filter(({ area }) => area.x < area.right && area.y < area.bottom);
  }

  #sendTo(plan, x) {
    if (x === undefined || plan.board) return;
    clearTimeout(this.#back);
    this.#beam.glideTo(ovalAt(plan, x, plan.room.high), this.#company.redraw);
    this.#back = setTimeout(() => {
      this.#back = 0;
      this.#beam.glideTo(this.#plan.oval, this.#company.redraw);
    }, LOOKS_FOR);
  }
}

const canvasOf = (sheet) => sheet.showOn(document.createElement('canvas'));
