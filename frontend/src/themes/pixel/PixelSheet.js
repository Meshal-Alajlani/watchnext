import { inkOf } from './colors.js';

/**
 * A sheet of pixels to paint on, one by one and fast. Its colors are the numbers of inkOf(). Whatever lies outside is
 * left out, so nobody has to check the edges.
 */
export class PixelSheet {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.pixels = new Uint32Array(width * height); // 0 is empty
  }

  put(x, y, ink) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.pixels[y * this.width + x] = ink;
  }

  box(x, y, width, height, ink) {
    for (let j = y; j < y + height; j++) for (let i = x; i < x + width; i++) this.put(i, j, ink);
  }

  /** A drawing made of letters. colors: letter => '#rrggbb' */
  stamp(rows, x, y, colors) {
    const inks = Object.fromEntries(Object.entries(colors).map(([letter, color]) => [letter, inkOf(color)]));
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (inks[row[i]]) this.put(x + i, y + j, inks[row[i]]);
    });
  }

  /** Single pixels take a color from around them, so only groups stay. That is what makes it look drawn and not noisy. */
  tidy() {
    const from = this.pixels.slice();
    const { width, height } = this;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        const ink = from[i];
        if (!ink || ink === from[i - 1] || ink === from[i + 1] || ink === from[i - width] || ink === from[i + width]) continue;
        const around = [from[i - 1], from[i + 1], from[i - width], from[i + width]];
        const common = around.find((other, n) => other && around.indexOf(other) !== n);
        if (common) this.pixels[i] = common;
      }
    }
  }

  /** Makes the canvas as big as the sheet and shows it there. */
  showOn(canvas) {
    fitCanvas(canvas, this.width, this.height);
    canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.pixels.buffer), this.width, this.height), 0, 0);
    return canvas;
  }

  /** For CSS: url("..."). */
  toUrl() {
    return `url("${this.showOn(document.createElement('canvas')).toDataURL()}")`;
  }
}

/** Gives a canvas its size in our pixels, each two of the screen's. */
export function fitCanvas(canvas, width, height) {
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${width * 2}px`;
  canvas.style.height = `${height * 2}px`;
}
