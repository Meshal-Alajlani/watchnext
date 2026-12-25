import { wantsCalm } from './calm.js';
import { endAll, followEach } from './follow.js';
import { BOARD, measurePage } from './page.js';

/**
 * The scene behind the top of every page. It is painted once, and again when the page changes.
 *
 * @param {object} options
 * @param {{canvas: HTMLCanvasElement, stays?: number}[]} options.layers  from the back to the front. stays: how much of the
 *   scrolling the layer follows, so the farther away something is, the slower it leaves
 * @param {import('./page.js').Sizes} options.sizes
 * @param {(page: import('./page.js').Page) => void} options.paint
 * @param {() => string|number} [options.sceneName]  when not every page has the same scene: which one this page has
 * @returns {{stage: HTMLElement, end: () => void}}
 */
export function openBackdrop({ layers, sizes, paint, sceneName = () => '' }) {
  const stage = document.createElement('div');
  stage.className = 'pixel-backdrop';
  stage.setAttribute('aria-hidden', 'true');
  stage.append(...layers.map(({ canvas }) => canvas));
  document.body.prepend(stage);
  let painted = ''; // what the last picture was made of
  let foot = 0;
  let waiting = 0;

  /** The layers move by whole pixels, so they stay on the grid. */
  const shiftLayers = () => {
    const scrolled = wantsCalm() ? 0 : window.scrollY;
    if (scrolled > foot * 2) return;
    for (const { canvas, stays } of layers) {
      if (stays) canvas.style.transform = `translateY(${Math.floor(scrolled * stays) * 2}px)`;
    }
  };
  const look = () => {
    if (!stage.isConnected) return; // it ended while this was waiting
    const scene = sceneName(); // first: a theme can make the top of the page higher for one of its scenes
    const page = measurePage(sizes);
    if (!page) return;
    const key = JSON.stringify([scene, page.width, page.foot, page.quiet, page.board]);
    if (key === painted) return;
    painted = key;
    foot = page.foot;
    stage.style.height = `${foot * 2}px`;
    paint(page);
    shiftLayers();
  };
  const lookSoon = () => {
    cancelAnimationFrame(waiting);
    waiting = requestAnimationFrame(look);
  };

  const onScroll = () => requestAnimationFrame(shiftLayers);
  window.addEventListener('scroll', onScroll, { passive: true });
  const stopFollowing = followPage(lookSoon);
  lookSoon();

  const end = () => {
    cancelAnimationFrame(waiting);
    window.removeEventListener('scroll', onScroll);
    stopFollowing();
    stage.remove();
  };
  return { stage, end };
}

/** Calls onChange when the window, or anything that decides about the scene, changes. */
function followPage(onChange) {
  const sizes = new ResizeObserver(onChange);
  sizes.observe(document.documentElement);
  const parts = followEach(`main, main h1, ${BOARD}`, (part) => {
    sizes.observe(part);
    onChange();
    return () => {
      sizes.unobserve(part);
      onChange();
    };
  });
  document.fonts.ready.then(onChange); // the heading has another width now
  return endAll([() => sizes.disconnect(), parts]);
}
