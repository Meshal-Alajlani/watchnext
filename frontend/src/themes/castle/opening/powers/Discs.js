/** Many round dabs that go on the canvas all at once, which is much quicker than one after the other. */
export class Discs {
  #image;
  #inks;

  /** @param {CanvasRenderingContext2D} pen */
  constructor(pen) {
    this.#image = pen.createImageData(pen.canvas.width, pen.canvas.height);
    this.#inks = new Uint32Array(this.#image.data.buffer);
  }

  /** ink: a color of inkOf() */
  dab(x, y, radius, ink) {
    const { width, height } = this.#image;
    const [middle, line] = [Math.round(x), Math.round(y)];
    for (let row = Math.max(0, Math.ceil(line - radius)); row <= Math.min(height - 1, line + radius); row++) {
      const half = Math.floor(Math.sqrt(radius * radius - (row - line) ** 2));
      const [first, last] = [Math.max(0, middle - half), Math.min(width, middle + half + 1)];
      if (first < last) this.#inks.fill(ink, row * width + first, row * width + last);
    }
  }

  putOn(pen) {
    pen.putImageData(this.#image, 0, 0);
  }
}
