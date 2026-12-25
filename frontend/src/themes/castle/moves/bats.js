import { wantsCalm } from '../../pixel/calm.js';
import { randomFrom } from '../../pixel/chance.js';
import { briefly, dab, placeOf, playEffect } from '../../pixel/effect.js';
import { spriteOf } from '../../pixel/letters.js';
import { smallPosterOf } from '../../pixel/smallPoster.js';
import { BAT, flyingBats, WINGS } from '../bat.js';
import { EYES } from '../colors.js';

const FPS = 18;
const LASTS = 760; // milliseconds
const FRAMES = Math.floor((LASTS * FPS) / 1000);

/** Not for me: the poster falls apart into bats, cut from its own picture, and they fly off. */
export const turnIntoBats = (picture) => playFlock(picture, (frame) => frame);

/** Undone: they come back and are a poster again. */
export const gatherBats = (picture) => playFlock(picture, (frame) => FRAMES - frame);

/** @param {(frame: number) => number} timeAt  how far the bats are, at a frame of the effect */
function playFlock(picture, timeAt) {
  const area = placeOf(picture.getBoundingClientRect());
  const poster = wantsCalm() ? null : smallPosterOf(picture, area);
  if (!poster) return;
  const cuts = WINGS.map((rows) => cutIntoBats(poster, rows));
  const bats = batsOf(area);
  briefly(picture, 'pixel-gone', LASTS);

  const draw = (pen, frame) => {
    const time = timeAt(frame);
    for (const bat of bats) {
      const flown = time - bat.leavesAt;
      if (flown <= 0) pen.drawImage(poster, bat.x, bat.y, BAT.width, BAT.height, area.x + bat.x, area.y + bat.y, BAT.width, BAT.height);
      else drawPiece(pen, cuts[(frame + bat.x) & 1], bat, placeAfter(bat, flown, area));
    }
  };
  playEffect(LASTS, draw, { fps: FPS });
}

function drawPiece(pen, cut, { x, y }, place) {
  pen.drawImage(cut, x, y, BAT.width, BAT.height, place.x, place.y, BAT.width, BAT.height);
  dab(pen, EYES, place.x + (BAT.width >> 1) - 1, place.y + 4);
  dab(pen, EYES, place.x + (BAT.width >> 1) + 1, place.y + 4);
}

/** The poster with only the shapes of bats left of it, one beside the other. */
function cutIntoBats(poster, rows) {
  const cut = document.createElement('canvas');
  cut.width = poster.width;
  cut.height = poster.height;
  const pen = cut.getContext('2d');
  pen.drawImage(poster, 0, 0);
  pen.globalCompositeOperation = 'destination-in';
  pen.fillStyle = pen.createPattern(spriteOf(rows, { '#': '#000000', e: '#000000' }), 'repeat');
  pen.fillRect(0, 0, cut.width, cut.height);
  return cut;
}

/** Those at the top leave first. */
function batsOf({ width, height, x: seed }) {
  const random = randomFrom(seed + 13);
  const bats = [];
  for (let y = 0; y < height; y += BAT.height) {
    for (let x = 0; x < width; x += BAT.width) {
      const side = (x / width - 0.5) * 2;
      bats.push({ x, y, leavesAt: (y / height) * 4 + random() * 2.5, side: side + random() - 0.5, climb: 5 + random() * 6, wave: random() * 6 });
    }
  }
  return bats;
}

function placeAfter({ x, y, side, climb, wave }, flown, area) {
  return {
    x: Math.round(area.x + x + side * flown * flown * 1.1 + Math.sin(flown + wave) * 3),
    y: Math.round(area.y + y - climb * flown * (0.4 + flown * 0.12) + Math.cos(flown * 1.4 + wave) * 2),
  };
}

/** Somebody with wings leaves its place and flies up out of the window. from: in our pixels, in the window. sprites: its wings up, and down */
export function flyOff(from, sprites = flyingBats('#33253f')) {
  const side = from.x < window.innerWidth / 4 ? 1 : -1;
  const draw = (pen, frame) => {
    const x = Math.round(from.x + side * frame * (2 + frame * 0.22));
    const y = Math.round(from.y + Math.sin(frame / 2.2) * 5 + (frame < 4 ? frame * 2 : 8 - (frame - 4) * 3));
    pen.drawImage(sprites[(frame >> 1) & 1], x, y);
  };
  playEffect(1300, draw, { fps: 18 });
}

/** The Count is a few bats for a moment. isLeaving: or he comes back */
export function countAsBats({ x, y, width, height }, isLeaving = true) {
  const sprites = flyingBats('#2a1f38');
  const random = randomFrom(x + 3);
  const bats = Array.from({ length: 9 }, (_, i) => ({
    x: x + random() * (width - 6),
    y: y + (i / 9) * height,
    way: random() * Math.PI * 2,
    speed: 2.4 + random() * 2.5,
  }));
  const frames = 9;
  const draw = (pen, frame) => {
    const flown = isLeaving ? frame : frames - frame;
    bats.forEach((bat, i) => {
      const away = flown * bat.speed * (1 + flown * 0.12);
      pen.drawImage(sprites[(frame + i) & 1], Math.round(bat.x + Math.cos(bat.way) * away), Math.round(bat.y + Math.sin(bat.way) * away * 0.6 - flown * 2));
    });
  };
  playEffect((frames * 1000) / 16, draw, { fps: 16 });
}
