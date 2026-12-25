import { wantsCalm } from './calm.js';
import { inSteps } from './effect.js';
import { followElement } from './follow.js';
import { fitCanvas } from './PixelSheet.js';

/**
 * @typedef {object} Season
 * @property {number} width
 * @property {number} height
 * @property {boolean} isLow   there is only a little room for it
 * @property {number} count    episodes
 * @property {number} done     how many of them were seen
 * @property {number} share    how many episodes one mark stands for, in a long season
 * @property {number} step     while an episode is new: which step of its arrival. -1: nothing is new
 */

/**
 * Draws a season instead of its plain line, and again when an episode was seen. Returns how to end it.
 * @param {HTMLElement} line
 * @param {object} look
 * @param {{high: number, low: number}} look.heights
 * @param {number} look.markRoom  how much of the line one mark needs
 * @param {number} look.steps     of the arrival of a new episode
 * @param {number} look.pause     milliseconds between them
 * @param {(pen: CanvasRenderingContext2D, season: Season) => void} look.draw
 */
export function openSeasonLine(line, { heights, markRoom, steps, pause, draw }) {
  const isLow = line.matches('.WhereYouStopped__line');
  const height = isLow ? heights.low : heights.high;
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-scene';
  line.append(canvas);
  let doneBefore = Number(line.dataset.done);

  const show = (step = -1) => {
    const width = Math.floor(line.clientWidth / 2);
    if (!width) return;
    fitCanvas(canvas, width, height);
    const count = Number(line.dataset.count) || 1;
    const share = Math.ceil((count * markRoom) / width);
    draw(canvas.getContext('2d'), { width, height, isLow, count, done: Number(line.dataset.done) || 0, share, step });
  };
  const onChange = () => {
    const done = Number(line.dataset.done) || 0;
    const isFurther = done > doneBefore;
    doneBefore = done;
    if (!isFurther || wantsCalm()) show();
    else inSteps([...Array.from({ length: steps }, (_, step) => () => show(step)), () => show()], pause);
  };
  show();
  const stop = followElement(line, ['data-done', 'data-count'], onChange, () => show());
  return () => {
    stop();
    canvas.remove();
  };
}
