import { wantsCalm } from './calm.js';
import { fitCanvas } from './PixelSheet.js';

/**
 * A short effect above everything, also above dialogs. It never takes a tap, and it's gone after `duration` milliseconds.
 * @param {number} duration
 * @param {(pen: CanvasRenderingContext2D, frame: number) => void} draw  places are in our pixels, from the window's corner
 */
export function playEffect(duration, draw, { fps = 20 } = {}) {
  if (wantsCalm()) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-effect';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.setAttribute('popover', 'manual');
  fitCanvas(canvas, Math.ceil(window.innerWidth / 2), Math.ceil(window.innerHeight / 2));
  document.body.append(canvas);
  canvas.showPopover?.(); // an older browser shows it below open dialogs

  const pen = canvas.getContext('2d');
  const start = performance.now();
  let shown = -1;
  const step = () => {
    const passed = performance.now() - start;
    if (passed >= duration) {
      canvas.remove();
      return;
    }
    const frame = Math.floor((passed * fps) / 1000);
    if (frame !== shown) {
      shown = frame;
      pen.clearRect(0, 0, canvas.width, canvas.height);
      draw(pen, frame);
    }
    requestAnimationFrame(step);
  };
  step();
}

/** Where something is in the window, in our pixels. */
export function placeOf(rect) {
  const [x, y, width, height] = [rect.left, rect.top, rect.width, rect.height].map((value) => Math.round(value / 2));
  return { x, y, width, height };
}

/** One block of color. */
export function dab(pen, color, x, y, width = 1, height = 1) {
  pen.fillStyle = color;
  pen.fillRect(x, y, width, height);
}

/** Calls these one after the other, with a pause between them. */
export const inSteps = (steps, pause) => steps.forEach((step, i) => setTimeout(step, i * pause));

/** Gives an element a class for a moment. The CSS says what happens then. */
export function briefly(element, className, duration) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth; // the browser has to notice that it was gone, or the animation doesn't start again
  element.classList.add(className);
  setTimeout(() => element.classList.remove(className), duration);
}
