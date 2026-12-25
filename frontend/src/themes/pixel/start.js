import { followPageTop } from './pageTop.js';

/** What every pixel theme starts with: the shared styles, which wait for data-pixel. Returns how to end it. */
export function startPixels() {
  const root = document.documentElement;
  root.toggleAttribute('data-pixel', true);
  const endPageTop = followPageTop();
  return () => {
    endPageTop();
    root.removeAttribute('data-pixel');
  };
}
