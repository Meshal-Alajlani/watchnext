import { endAll, followEach } from '../../pixel/follow.js';
import { arriveInBlocks } from '../../pixel/mosaic.js';

/** "Another one": the cars flash their headlights once, and the next poster comes in blocks. */
export function changeFilms(landscape) {
  const onClick = (event) => event.target.closest('.Tonight__choose button:not(:disabled)') && landscape.flash();
  document.addEventListener('click', onClick);
  const posters = followEach('.Tonight__poster.Tonight__arrives img', (image) => {
    image.decode().then(() => arriveInBlocks(image), () => {}); // a poster that can't be loaded just doesn't come
  });
  return endAll([() => document.removeEventListener('click', onClick), posters]);
}
