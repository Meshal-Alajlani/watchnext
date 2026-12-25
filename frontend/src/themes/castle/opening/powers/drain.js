import { apart, farthest, middleOf } from './places.js';
import { drawRim, levelAt } from './rim.js';
import { blend, blendRects, partOf, slowBoth, slowEnd, slowStart } from './time.js';
import { drawVeins, growVeins } from './veins.js';

/**
 * When what happens, in milliseconds. Slow is no slow motion: he drinks more often then. One number for every swallow:
 * left: how much of the page still has its color after it. light: how bright the gray page is then. full: how high the
 * blood stands around the poster. much: how much thicker the veins get where the blood is.
 */
const TIMES = {
  fast: {
    veins: { count: 4, depth: 0 }, grow: [0, 150],
    swallows: [[150, 360]], left: [0], light: [0.4], full: [1], much: [0.9],
    move: [360, 480], swap: 420, gray: 475, gives: [480, 700],
  },
  normal: {
    veins: { count: 5, depth: 1 }, grow: [0, 320],
    swallows: [[330, 590], [630, 870]], left: [0.4, 0], light: [0.65, 0.4], full: [0.5, 1], much: [0.8, 1],
    move: [870, 1050], swap: 960, gray: 1040, gives: [1050, 1350],
  },
  slow: {
    veins: { count: 6, depth: 2 }, grow: [0, 480],
    swallows: [[500, 760], [800, 1050], [1090, 1320]], left: [0.6, 0.28, 0], light: [0.8, 0.6, 0.4], full: [0.35, 0.7, 1], much: [0.6, 0.9, 1.2],
    move: [1320, 1570], swap: 1445, gray: 1545, gives: [1570, 2100],
  },
};
const THROB = { before: 50, after: 170, by: 0.07 }; // the poster, when blood arrives and when it lets go of the color
const LIGHT = { change: 0.04, new: 0.75 }; // of the gray page: nearly black while the pages change, good to read before the color is back
const GULP = [1.1, -0.15]; // from beyond the end of a vein into the poster
const TAIL = 0.34; // of a vein that is left behind the last gulp, thinner and thinner
const ALONG = { much: 0.35, wide: 0.2 }; // the color stays longer beside a vein, because it leaves through it
const POINTS = 72; // of the edge between color and gray
const ROUGH = Array.from({ length: POINTS }, (_, i) => { // like something wet. Always the same, so it doesn't tremble
  const turn = (i / POINTS) * Math.PI * 2;
  return 1 + 0.045 * Math.sin(turn * 4 + 1) + 0.04 * Math.sin(turn * 7 + 3) + 0.025 * Math.sin(turn * 13);
});

/**
 * Drain: the poster grows veins into the page and drinks its color through them, swallow by swallow. The new page gets it back.
 * @type {import('../playPower.js').Power}
 */
export const drain = {
  lasts: (speed) => TIMES[speed].gives[1],
  begin(stage, { from, to }, speed) {
    const times = TIMES[speed];
    const veins = growVeins(stage, from, times.veins);
    const drunk = times.swallows.at(-1)[1];

    return (ms) => {
      const throb = throbAt(ms, times);
      const poster = swollen(blendRects(from, to, slowBoth(partOf(ms, times.move))), throb);
      const middle = middleOf(poster);
      const far = farthest(stage, middle) * 1.16; // the edge is rough, and all of it has to be outside
      const isGiving = ms >= times.gives[0];
      const reach = far * (isGiving ? slowEnd(partOf(ms, times.gives)) : colorLeft(ms, times));
      const edge = edgeAround(middle, reach, isGiving ? [] : veins.angles);

      stage.show({ isNew: ms >= times.swap, poster, gray: { edge, light: lightAt(ms, times, drunk) } });
      if (ms < drunk) drawVeins(stage.pen, veins, veinsAt(ms, times));
      const level = levelAt(ms, times);
      if (level !== null) drawRim(stage.pen, poster, level, throb);
    };
  },
};

/** They grow, carry one gulp per swallow, and withdraw behind the last one. */
function veinsAt(ms, { grow, swallows, much }) {
  const now = swallows.findLastIndex(([start]) => ms >= start);
  const grown = (1 - (1 - partOf(ms, grow)) ** 1.6) * 1.4; // the branches end later than the veins
  if (now < 0) return { grown, gulp: null };
  const at = blend(...GULP, slowStart(partOf(ms, swallows[now])));
  return { grown: now === swallows.length - 1 ? Math.min(grown, at + TAIL) : grown, gulp: { at, much: much[now] } };
}

/** Every swallow starts slowly and pulls harder at its end. */
function colorLeft(ms, { swallows, left }) {
  return swallows.reduce((color, swallow, i) => blend(color, left[i], slowStart(partOf(ms, swallow))), 1);
}

function lightAt(ms, { swallows, light, swap, gray }, drunk) {
  if (ms >= swap) return blend(LIGHT.change, LIGHT.new, slowEnd(partOf(ms, [swap, gray])));
  const now = swallows.reduce((before, swallow, i) => blend(before, light[i], partOf(ms, swallow)), 1);
  return blend(now, LIGHT.change, partOf(ms, [drunk, swap]));
}

/** @returns {import('./places.js').Point[]} */
function edgeAround({ x, y }, reach, angles) {
  return ROUGH.map((rough, i) => {
    const turn = (i / POINTS) * Math.PI * 2;
    const beside = Math.max(0, ...angles.map((angle) => Math.exp(-((apart(turn, angle) / ALONG.wide) ** 2))));
    const far = reach * rough * (1 + ALONG.much * beside);
    return { x: x + Math.cos(turn) * far, y: y + Math.sin(turn) * far };
  });
}

/** 1 when blood arrives at the poster, and once more when the poster lets go of the color. */
function throbAt(ms, { swallows, gives }) {
  const beats = [...swallows.map(([, end]) => end), gives[0]];
  return Math.max(0, ...beats.map((at) => partOf(ms, [at - THROB.before, at]) - partOf(ms, [at, at + THROB.after])));
}

function swollen({ x, y, width, height }, throb) {
  const more = width * THROB.by * throb;
  return { x: x - more / 2, y: y - more * 0.75, width: width + more, height: height + more * 1.5 };
}
