import { openBackdrop } from '../../pixel/backdrop.js';
import { wantsCalm } from '../../pixel/calm.js';
import { followEach } from '../../pixel/follow.js';
import { openScene } from '../../pixel/scene.js';
import { SUN } from '../palettes.js';
import { airOf } from './air.js';
import { drawGlow } from './bigScreen.js';
import { Film } from './film.js';
import { paintHill } from './hill.js';
import { paintMountains } from './mountains.js';
import { planScene } from './plan.js';
import { paintSky } from './sky.js';

const FRAMES_PER_SECOND = 5;
const SIZES = {
  belowBoard: 34,
  belowButtons: 20, // the cars
  roomForAll: 630, // from this width the big screen fits between the greeting and its buttons
};

/**
 * The scene behind the top of every page: sky, mountains, and the hill with the cinema. Only the air moves by itself, on a
 * canvas of its own.
 */
export class Landscape {
  #palette;
  #sky = document.createElement('canvas');
  #mountains = document.createElement('canvas');
  #hill = document.createElement('canvas');
  #film;
  #air;
  #plan = null;
  #backdrop;
  #stopFilms;

  constructor(palette) {
    this.#palette = palette;
    this.#film = new Film(palette);
    this.#backdrop = openBackdrop({
      layers: [
        { canvas: this.#sky, stays: 0.2 },
        { canvas: this.#mountains, stays: 0.09 },
        { canvas: this.#hill },
        { canvas: this.#film.canvas },
      ],
      sizes: SIZES,
      paint: (page) => this.#paint(page),
    });
    this.#air = this.#openAir();
    this.#stopFilms = followEach('.HomeHero__heroPoster img, main .Poster__poster img', () => this.#film.play());
  }

  /** The headlights of all cars, for a moment. */
  flash() {
    if (!this.#plan?.board || wantsCalm()) return;
    this.#showHill(true);
    setTimeout(() => this.#showHill(false), 160);
  }

  end() {
    this.#stopFilms();
    this.#air.end();
    this.#backdrop.end();
  }

  #openAir() {
    const drawAir = airOf(this.#palette);
    const { stage } = this.#backdrop;
    const air = openScene({
      host: stage,
      height: () => this.#plan?.foot ?? 0,
      fps: FRAMES_PER_SECOND,
      draw: (pen, width, height, frame) => this.#plan && !this.#plan.isSlim && drawAir(pen, this.#plan, frame),
    });
    if (this.#palette.phase === 'night' || this.#palette.phase === 'sunset') stage.append(air.canvas);
    else this.#sky.after(air.canvas); // the cloud goes behind the mountains
    return air;
  }

  #paint(page) {
    this.#plan = planScene(page);
    paintSky(this.#plan, this.#palette).showOn(this.#sky);
    paintMountains(this.#plan, this.#palette).showOn(this.#mountains);
    this.#showHill();
    this.#film.moveTo(this.#plan);
    this.#air.paint();
  }

  #showHill(isFlash = false) {
    const { screen, board, horizon } = this.#plan;
    paintHill(this.#plan, this.#palette).showOn(this.#hill);
    const lamp = screen ?? (board && { x: board.x, y: board.y, width: board.right - board.x, height: board.bottom - board.y });
    if (lamp && this.#palette.isLit) drawGlow(this.#hill.getContext('2d'), lamp, horizon + 5, SUN, isFlash);
  }
}
