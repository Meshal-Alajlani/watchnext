const SOLES = 92; // rows of a frame down to the floor

/** One animation: a sheet with its frames side by side, and how long each of them stays. It knows no states. */
export class Move {
  #sheet;
  #width;
  #height;
  #ends; // when each frame is over

  /** @param {CanvasImageSource} sheet  @param {{frame: number[], milliseconds: number[]}} timing */
  constructor(sheet, { frame: [width, height], milliseconds }) {
    this.#sheet = sheet;
    [this.#width, this.#height] = [width, height];
    let end = 0;
    this.#ends = milliseconds.map((ms) => (end += ms));
  }

  get length() {
    return this.#ends.at(-1);
  }

  frameAt(time) {
    const frame = this.#ends.findIndex((end) => time < end);
    return frame < 0 ? this.#ends.length - 1 : frame;
  }

  /** How many milliseconds the frame of this time still stays. */
  restAt(time) {
    return this.#ends[this.frameAt(time)] - time;
  }

  /** x, y: the middle of his feet, on the floor. */
  draw(pen, x, y, time) {
    const from = this.frameAt(time) * this.#width;
    pen.drawImage(this.#sheet, from, 0, this.#width, this.#height, x - this.#width / 2, y - SOLES, this.#width, this.#height);
  }
}
