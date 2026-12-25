import { wantsCalm } from './calm.js';
import { fitCanvas } from './PixelSheet.js';

/**
 * A small canvas inside an element, enlarged without smoothing. It is painted again when the element changes its size and,
 * with `fps`, that many times a second while it can be seen.
 *
 * @param {object} options
 * @param {HTMLElement} options.host
 * @param {(pen: CanvasRenderingContext2D, width: number, height: number, frame: number) => void} options.draw  sizes in our pixels
 * @param {() => number} [options.height]  in our pixels. Without it: as high as the host
 * @param {number} [options.fps]           0: a still picture
 * @returns {{canvas: HTMLCanvasElement, isSeen: boolean, paint: () => void, end: () => void}}
 */
export function openScene({ host, draw, height = () => Math.ceil(host.clientHeight / 2), fps = 0, className = '' }) {
  const canvas = document.createElement('canvas');
  canvas.className = `pixel-scene ${className}`;
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  let frame = 0;
  let timer = 0;
  let isSeen = true;

  const paint = () => {
    const width = Math.ceil(host.clientWidth / 2);
    const high = height();
    if (!width || !high) return;
    if (width !== canvas.width || high !== canvas.height) fitCanvas(canvas, width, high);
    const pen = canvas.getContext('2d');
    pen.imageSmoothingEnabled = false;
    pen.clearRect(0, 0, width, high);
    draw(pen, width, high, frame);
  };
  const next = () => {
    frame++;
    paint();
  };
  const run = () => {
    clearInterval(timer);
    if (fps && isSeen && !document.hidden && !wantsCalm()) timer = setInterval(next, 1000 / fps);
  };

  const eye = new IntersectionObserver(([entry]) => {
    isSeen = entry.isIntersecting;
    run();
  });
  eye.observe(canvas);
  const size = new ResizeObserver(paint);
  size.observe(host);
  document.addEventListener('visibilitychange', run);
  paint();
  run();

  const end = () => {
    clearInterval(timer);
    eye.disconnect();
    size.disconnect();
    document.removeEventListener('visibilitychange', run);
    canvas.remove();
  };
  return {
    canvas,
    paint,
    end,
    /** Whether somebody can see it right now. */
    get isSeen() {
      return isSeen && !document.hidden;
    },
  };
}
