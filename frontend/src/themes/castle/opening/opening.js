import { wantsCalm } from '../../pixel/calm.js';
import { endAll, followEach } from '../../pixel/follow.js';
import { pictureOf } from '../../pixel/moves/pictureOf.js';
import { LiveOpening } from './LiveOpening.js';
import './opening.css';
import { inTurn, ORDER } from './order.js';
import { Preview } from './Preview.js';
import { lightSpeed } from './speedCandles.js';

/**
 * How titles open in a castle.
 * @typedef {object} Opening
 * @property {() => boolean} works  whether the browser can do it, and the visitor's device doesn't ask for less movement
 * @property {(app: import('../../ThemeSwitch.js').App, dress: import('../castle.js').Dress) => () => void} start
 */

const works = () => 'startViewTransition' in document && !wantsCalm();

/** With one of the Count's powers, as fast as the visitor chose on the Profile page. @type {Opening} */
export const withPowers = {
  works,
  start: ({ moments, speed }, dress) =>
    endAll([
      openTitles(moments, speed),
      followEach('.SpeedPicker__slider', (slider) => lightSpeed(slider, dress)),
      followEach('.SpeedPreview__preview', (box) => {
        const preview = new Preview(box, speed, inTurn([...new Set(ORDER)]));
        return () => preview.end();
      }),
    ]),
};

function openTitles(moments, speed) {
  const nextPower = inTurn(ORDER, Math.floor(Math.random() * ORDER.length)); // or a short visit would never see the rare one
  let latest = null;
  const open = ({ item, link }) => {
    latest?.end();
    const picture = works() && pictureOf(item, link.getBoundingClientRect());
    latest = picture ? new LiveOpening(picture.querySelector('.Poster__poster') ?? picture) : null;
  };
  return endAll([
    moments.on('open', open),
    moments.on('opened', () => latest?.play(nextPower(), speed.now())),
    () => latest?.end(),
  ]);
}
