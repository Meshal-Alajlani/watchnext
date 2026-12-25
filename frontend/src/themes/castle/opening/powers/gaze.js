import { inkOf } from '../../../pixel/colors.js';
import { eyeAt, faceFor } from './eyes.js';
import { glowAround, paintAround } from './glow.js';
import { farthest, middleOf } from './places.js';
import { blend, blendRects, partOf, slowBoth, slowEnd } from './time.js';

// When what happens, in milliseconds. The light only comes back when his eyes are shut. Who opens a title still looks at
// its poster, so his eyes need about half a second to be seen. Slow is no slow motion: he also has a look at the visitor.
const TIMES = {
  fast: { dark: [0, 90], open: [50, 150], look: [140, 180], lead: [225, 260], move: [255, 400], stare: null, shut: [350, 400], light: [400, 650] },
  normal: { dark: [0, 130], open: [90, 230], look: [240, 300], lead: [460, 520], move: [520, 820], stare: null, shut: [830, 910], light: [910, 1250] },
  slow: { dark: [0, 220], open: [180, 400], look: [420, 490], lead: [720, 800], move: [800, 1220], stare: [1130, 1200], shut: [1480, 1570], light: [1570, 2100] },
};
const EDGE = 30; // of the light: here more and more pixels are dark
const [CLEAR, DARK] = [0, inkOf('#08050c')];
const [BRIGHT, BLOOD, DEEP] = ['#d00114', '#7c0719', '#3a0610'].map(inkOf);

/**
 * Gaze: hypnosis. It gets dark, his eyes open and look at the poster, then at its new place, and the poster obeys.
 * @type {import('../playPower.js').Power}
 */
export const gaze = {
  lasts: (speed) => TIMES[speed].light[1],
  begin(stage, { from, to }, speed) {
    const times = TIMES[speed];
    const face = faceFor(stage, from, to);
    const lookAt = lookBetween(face, [from, to], stage.width / 8, times);

    return (ms) => {
      const poster = blendRects(from, to, slowBoth(partOf(ms, times.move)));
      const middle = middleOf(poster);
      const eyes = {
        size: face.size,
        open: slowEnd(partOf(ms, times.open)) * (1 - partOf(ms, times.shut)),
        look: lookAt(ms),
        held: partOf(ms, times.look),
      };
      const light = lightAt(ms, times, poster, farthest(stage, middle) + EDGE);
      const glowAt = glowAround(poster, [DEEP, BLOOD], blend(1.55, 1.3, eyes.held));
      const rimAt = eyes.held > 0 ? rimOf(poster, middle) : () => CLEAR;

      stage.show({ isNew: ms >= times.dark[1], poster });
      paintAround(stage.pen, middle, (aside, below, dot) => {
        if ((Math.sqrt(aside * aside + below * below) - light) / EDGE <= dot) return CLEAR;
        return rimAt(aside, below) || eyeAt(aside + middle.x - face.x, below + middle.y - face.y, eyes, dot) || glowAt(aside, below, dot) || DARK;
      });
    };
  },
};

/** How far the light reaches around the poster: it closes in on it, and at the end it opens again. */
function lightAt(ms, { dark, light }, poster, far) {
  if (ms < light[0]) return blend(far, -EDGE, slowEnd(partOf(ms, dark)));
  return blend(poster.width / 4 - EDGE, far, 1 - (1 - partOf(ms, light)) ** 2);
}

/** Where his pupils are, -1 left to 1 right: first on the poster, then on its new place, and at the end on the visitor. */
function lookBetween(face, places, side, { look, lead, stare }) {
  const [first, second] = places.map((place) => Math.max(-1, Math.min(1, (middleOf(place).x - face.x) / side)));
  return (ms) => {
    const ahead = blend(blend(0, first, partOf(ms, look)), second, partOf(ms, lead));
    return stare ? blend(ahead, 0, partOf(ms, stare)) : ahead;
  };
}

/** The poster is lit from below, where his eyes are. So a dark one doesn't get lost in the dark either. */
function rimOf(poster, middle) {
  const [left, top] = [Math.round(poster.x / 2), Math.round(poster.y / 2)];
  const [right, bottom] = [left + Math.round(poster.width / 2), top + Math.round(poster.height / 2)];
  return (aside, below) => {
    const [x, y] = [Math.round(aside + middle.x), Math.round(below + middle.y)];
    if (x < left - 1 || x > right || y < top || y > bottom + 1) return CLEAR;
    if (y >= bottom) return BRIGHT;
    return x < left || x === right ? BLOOD : CLEAR;
  };
}
