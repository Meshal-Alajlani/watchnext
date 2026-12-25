import { putInBeam } from './beamFalls.js';
import { cutPicture } from './cutPicture.js';
import { blinkIris, closeIris, openIris } from './iris.js';

/**
 * What you choose is what gets the light.
 * @type {import('../../pixel/moves/answers.js').Moves}
 */
export const LIGHTS = {
  rate: ({ from, picture, after }) => (after === 'dislike' && picture ? blinkIris(picture) : putInBeam(from)),
  takeAway: ({ picture }) => closeIris(picture),
  bringBack: ({ from, picture, before, after }) => {
    if (before === 'dislike' && picture) openIris(picture);
    else if (after === 'like') putInBeam(from);
  },
  save: cutPicture,
};
