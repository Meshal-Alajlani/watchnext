import { wantsCalm } from '../../pixel/calm.js';
import { fitCanvas } from '../../pixel/PixelSheet.js';

const BLOCKS = [8, 4, 2, 1]; // a new picture gets sharper in these steps
const PAUSE = 80; // milliseconds between them
const EDGE = 2;
const FROM_THE_TOP = 0.24; // of the poster: faces are mostly there

/**
 * What plays on the big screen: the top pick, or the first title of the page. It shows a wide part of the poster, in the
 * scene's own big pixels.
 */
export class Film {
  canvas = document.createElement('canvas');
  #palette;
  #image = null; // the poster that is on, or on its way

  constructor(palette) {
    this.#palette = palette;
  }

  /** Puts the picture onto the screen of this plan. */
  moveTo({ screen }) {
    this.canvas.hidden = !screen;
    if (!screen) return;
    const [width, height] = [screen.width - 2 * EDGE, screen.height - 2 * EDGE];
    if (this.canvas.width !== width || this.canvas.height !== height) fitCanvas(this.canvas, width, height);
    this.canvas.style.left = `${(screen.x + EDGE) * 2}px`;
    this.canvas.style.top = `${(screen.y + EDGE) * 2}px`;
    this.#image = null;
    this.play();
  }

  /** Looks at what the page shows now. */
  play() {
    const image = document.querySelector('.HomeHero__heroPoster img') ?? document.querySelector('main .Poster__poster img');
    if (image === this.#image || this.canvas.hidden) return;
    this.#image = image;
    if (!image) return;
    if (image.complete) this.#show(image);
    else image.addEventListener('load', () => this.#show(image), { once: true });
  }

  #show(image, step = wantsCalm() ? BLOCKS.length - 1 : 0) {
    if (image !== this.#image || !image.naturalWidth) return; // another film started meanwhile
    this.#draw(image, BLOCKS[step]);
    if (step < BLOCKS.length - 1) setTimeout(() => this.#show(image, step + 1), PAUSE);
  }

  #draw(image, block) {
    const { width, height } = this.canvas;
    const small = document.createElement('canvas');
    small.width = Math.ceil(width / block);
    small.height = Math.ceil(height / block);
    const smallPen = small.getContext('2d');
    smallPen.imageSmoothingQuality = 'high';
    const shown = (image.naturalWidth * height) / width; // how much of the poster's height fits
    smallPen.drawImage(image, 0, image.naturalHeight * FROM_THE_TOP, image.naturalWidth, shown, 0, 0, small.width, small.height);

    const pen = this.canvas.getContext('2d');
    pen.imageSmoothingEnabled = false;
    pen.drawImage(small, 0, 0, small.width * block, small.height * block);
    if (!this.#palette.isLit) this.#fade(pen, width, height);
  }

  /** By day the sun shines on the screen, so the picture is pale. */
  #fade(pen, width, height) {
    pen.globalAlpha = 0.22;
    pen.fillStyle = this.#palette.screen[0];
    pen.fillRect(0, 0, width, height);
    pen.globalAlpha = 1;
  }
}
