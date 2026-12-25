import { wantsCalm } from '../../../pixel/calm.js';
import { dab } from '../../../pixel/effect.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { EYES } from '../../colors.js';
import { lightOf } from '../../drawing/light.js';
import { paintShelf } from './shelves.js';

const STEP = 45; // milliseconds
const MOVES = 9; // steps to open, and again to close
const STAYS = 26; // steps in between
const BLINK = [12, 13]; // of these
const ALL = MOVES * 2 + STAYS;

/** A shelf that slides aside. Somebody looks out of the dark behind it, blinks, and it closes again. */
export class SecretDoor {
  #redraw;
  #step = null; // null: closed
  #timer = 0;
  #picture = null;

  /** @param {() => void} redraw */
  constructor(redraw) {
    this.#redraw = redraw;
  }

  open() {
    if (this.#step !== null || wantsCalm()) return;
    this.#step = 0;
    this.#timer = setInterval(() => {
      this.#step = this.#step < ALL ? this.#step + 1 : null;
      if (this.#step === null) this.end();
      this.#redraw();
    }, STEP);
  }

  draw(pen, { door, lamps }) {
    if (this.#step === null) return;
    const inner = { x: door.x + 2, y: door.top, width: door.width - 4, height: door.bottom - door.top };
    this.#picture ??= pictureOf(door, lamps);
    dab(pen, '#030204', inner.x, inner.y, inner.width, inner.height);
    const seen = this.#step - MOVES;
    if (seen > 3 && seen < STAYS && !BLINK.includes(seen)) drawEyes(pen, inner.x + (inner.width >> 1), door.bottom - 24);
    const open = Math.round(inner.width * Math.min(1, this.#step / MOVES, (ALL - this.#step) / MOVES));
    const left = inner.width - open;
    if (left > 0) pen.drawImage(this.#picture, 2, 0, left, inner.height, inner.x + open, inner.y, left, inner.height);
  }

  end() {
    clearInterval(this.#timer);
    this.#step = null;
    this.#picture = null;
  }
}

function pictureOf({ x, top, bottom, width, seed }, lamps) {
  const sheet = new PixelSheet(width, bottom - top);
  const light = lightOf(lamps);
  paintShelf(sheet, { x: 0, top: 0, bottom: bottom - top, width, seed }, (i, j) => light(i + x, j + top));
  return sheet.showOn(document.createElement('canvas'));
}

function drawEyes(pen, middle, y) {
  for (const side of [-1, 1]) {
    dab(pen, EYES, middle + side * 5 - 1, y, 3, 2);
    dab(pen, '#ffd0b0', middle + side * 5, y);
  }
}
