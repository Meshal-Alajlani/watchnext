import { inkOf } from '../../../pixel/colors.js';
import { Discs } from './Discs.js';
import { apart, middleOf } from './places.js';
import { blend } from './time.js';

const TURN = Math.PI * 2;
const APART = TURN * (35 / 360); // the least between two of them
const ROOM = 7; // times its thickness. Where the page ends sooner, none grows, because a short one looks like a leech
const REACH = 0.82; // of the way to the end of the page
const STEP = 1; // from one point of a vein to the next, in our pixels
const BRANCHES = [{ at: 0.42, turn: 0.55 }, { at: 0.66, turn: -0.5 }]; // where on the vein, and which way
const [EDGE, BODY, SIDE, WET, SHINE] = ['#1e060e', '#7c0719', '#9a0d1f', '#d00114', '#fc4732'].map(inkOf);

/**
 * @typedef {object} Veins
 * @property {number[]} angles  where they go
 * @property {{x: number, y: number, when: number, thick: number, shines: boolean}[]} points  when: the growing tip gets there,
 *   0 at the poster, 1 at the end
 */

/**
 * Veins that grow out of a poster into the page. Their way never changes, only how thick they are.
 * @param {import('../Stage.js').Stage} stage
 * @param {DOMRect} poster
 * @param {{count: number, depth: number}} many  depth: how often they branch
 * @returns {Veins}
 */
export function growVeins(stage, poster, { count, depth }) {
  const middle = middleOf(poster);
  const thick = Math.max(3.4, Math.min(9, poster.width / 22));
  const page = { x: 0, y: 0, width: stage.width, height: stage.height };
  const roomAt = (angle) => wayOut(page, middle, angle) - wayOut(poster, middle, angle);
  const angles = anglesOf(stage.others, middle, count, (angle) => roomAt(angle) > ROOM * thick);
  const points = angles.flatMap((angle, i) => {
    const start = wayOut(poster, middle, angle) - 5;
    const from = { x: middle.x + Math.cos(angle) * start, y: middle.y + Math.sin(angle) * start };
    return veinOf({ from, angle, long: roomAt(angle) * REACH + 5, thick: [thick, thick * 0.24], when: [0, 1], seed: i * 1.7 + 1, depth });
  });
  return { angles, points };
}

/**
 * @param {CanvasRenderingContext2D} pen
 * @param {Veins} veins
 * @param {{grown: number, gulp: {at: number, much: number}|null}} now  grown: how far the tips are. gulp: where the
 *   swallowed blood is, and how much thicker it makes the vein there
 */
export function drawVeins(pen, { points }, { grown, gulp }) {
  const discs = new Discs(pen);
  const alive = points.filter(({ when }) => when <= grown).map((point) => ({ ...point, ...fillOf(point, grown, gulp) }));
  for (const { x, y, radius } of alive) discs.dab(x, y, radius + 1, EDGE);
  for (const { x, y, radius, full } of alive) discs.dab(x, y, radius, full > 0.35 ? SIDE : BODY);
  for (const { x, y, radius, full, shines } of alive) {
    if (radius < 1.6) continue;
    discs.dab(x - radius * 0.25, y - radius * 0.35, radius * 0.4, full > 0.35 ? WET : SIDE);
    if (shines || full > 0.6) discs.dab(x - radius * 0.35, y - radius * 0.5, radius * 0.14, full > 0.6 ? SHINE : WET);
  }
  discs.putOn(pen);
}

/** How full of blood a point is right now, and how thick that makes it. */
function fillOf({ when, thick }, grown, gulp) {
  const full = gulp ? Math.exp(-(((when - gulp.at) / 0.1) ** 2)) : 0;
  const tip = Math.min(1, 0.15 + (grown - when) * 3.4); // thin at its end
  return { full, radius: Math.max(0.5, (tip * (thick * (1 + full * (gulp?.much ?? 0)) + full * 1.5)) / 2) };
}

/** One vein and its branches, as points. thick, when: at its start and at its end */
function veinOf({ from, angle, long, thick, when, seed, depth }) {
  const swing = Math.min(13, long * 0.075);
  const [along, aside] = [{ x: Math.cos(angle), y: Math.sin(angle) }, { x: -Math.sin(angle), y: Math.cos(angle) }];
  const placeAt = (part) => {
    const sway = swing * Math.sin(Math.PI * Math.min(1, part * 1.15)) * (Math.sin(part * 8 + seed) + 0.45 * Math.sin(part * 19 + seed * 2));
    return { x: from.x + along.x * long * part + aside.x * sway, y: from.y + along.y * long * part + aside.y * sway };
  };
  const steps = Math.ceil(long / STEP);
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const part = i / steps;
    const knot = 1 + 0.14 * Math.sin(part * 27 + seed * 3); // never quite the same thickness
    return { ...placeAt(part), when: blend(...when, part), thick: blend(...thick, part ** 0.75) * knot, shines: Math.sin(part * 34 + seed) > 0.25 };
  });
  if (!depth) return points;

  const side = Math.sin(seed * 5) > 0 ? 1 : -1;
  const branches = BRANCHES.flatMap(({ at, turn }, i) => {
    const starts = blend(...when, at);
    return veinOf({
      from: placeAt(at),
      angle: angle + turn * side,
      long: long * 0.36,
      thick: [blend(...thick, at ** 0.75) * 0.72, thick[1] * 0.7],
      when: [starts, starts + (when[1] - when[0]) * 0.36],
      seed: seed + i + 0.6,
      depth: depth - 1,
    });
  });
  return points.concat(branches);
}

/** Toward the other posters first, the big ones before the small ones, then where the widest gaps are. */
function anglesOf(others, middle, count, hasRoom) {
  const chosen = [];
  const gapTo = (angle) => Math.min(TURN, ...chosen.map((other) => apart(angle, other)));
  const goals = others.map(({ x, y, size }) => {
    const [aside, below] = [x - middle.x, y - middle.y];
    return { angle: Math.atan2(below, aside), much: size * Math.min(1, Math.hypot(aside, below) / 150) };
  });
  for (const { angle } of goals.sort((a, b) => b.much - a.much)) {
    if (chosen.length < count && gapTo(angle) > APART && hasRoom(angle)) chosen.push(angle);
  }
  const free = Array.from({ length: 72 }, (_, i) => (i / 72) * TURN).filter(hasRoom);
  while (chosen.length < count && free.length) {
    const widest = free.reduce((best, angle) => (gapTo(angle) > gapTo(best) ? angle : best));
    if (gapTo(widest) < APART * 0.7) break;
    chosen.push(widest);
  }
  return chosen;
}

/** How far it is from a point to the edge of the box around it, in our pixels. */
function wayOut({ x, y, width, height }, from, angle) {
  const [aside, below] = [Math.cos(angle), Math.sin(angle)];
  const sideways = (aside > 0 ? (x + width) / 2 - from.x : x / 2 - from.x) / aside;
  const upright = (below > 0 ? (y + height) / 2 - from.y : y / 2 - from.y) / below;
  return Math.min(aside ? sideways : Infinity, below ? upright : Infinity);
}
