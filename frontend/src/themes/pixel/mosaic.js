import { wantsCalm } from './calm.js';

const BLOCKS = [16, 8, 4]; // the size of the blocks, in the screen's pixels, one step after the other

/** A picture that comes in blocks, which get smaller until it's sharp. */
export function arriveInBlocks(image, pause = 60) {
  if (wantsCalm() || !image.complete || !image.naturalWidth || !image.clientWidth) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-mosaic';
  image.parentElement.append(canvas);

  const show = (step) => {
    if (step >= BLOCKS.length || !canvas.isConnected) {
      canvas.remove();
      return;
    }
    canvas.width = Math.max(2, Math.round(image.clientWidth / BLOCKS[step]));
    canvas.height = Math.max(2, Math.round(image.clientHeight / BLOCKS[step]));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    setTimeout(() => show(step + 1), pause);
  };
  show(0);
}
