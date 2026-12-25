import { openBackdrop } from '../../pixel/backdrop.js';
import { brushOn } from '../../pixel/brush.js';
import { wantsCalm } from '../../pixel/calm.js';
import { inSteps } from '../../pixel/effect.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { openScene } from '../../pixel/scene.js';
import { LEADER, paintLeader } from './leader.js';
import { planHall } from './plan.js';
import { PROJECTOR, reelsOf } from './projector.js';
import { paintReel, reelSize } from './reel.js';
import { paintRoom } from './room.js';

const FRAMES_PER_SECOND = 5;
const COUNT_PAUSE = 120; // milliseconds between two pictures of the countdown
const SIZES = { belowBoard: 40, belowButtons: 17, roomForAll: Infinity };

/** The hall behind the top of every page. Only the reels of the projector move, on a canvas of their own. */
export class Hall {
  #room = document.createElement('canvas');
  #plan = null;
  #turns = 0;
  #leader = null; // the picture of the countdown that is on the screen
  #backdrop;
  #film;

  constructor() {
    this.#backdrop = openBackdrop({ layers: [{ canvas: this.#room }], sizes: SIZES, paint: (page) => this.#paint(page) });
    this.#film = openScene({
      host: this.#backdrop.stage,
      height: () => this.#plan?.foot ?? 0,
      fps: FRAMES_PER_SECOND,
      draw: (pen, width, height, frame) => this.#drawFilm(pen, frame),
    });
    this.#room.after(this.#film.canvas);
  }

  /** Where the projector is in the window of the browser, in our pixels. */
  get projectors() {
    const { projector } = this.#plan ?? {};
    if (!projector) return [];
    const y = projector.y - window.scrollY / 2;
    return [{ x: projector.x, y, right: projector.x + PROJECTOR.width, bottom: y + PROJECTOR.height }];
  }

  /** Starts a film: the reels turn faster, and the numbers run on the screen when no words are on it. */
  run() {
    if (wantsCalm() || this.#leader) return;
    const steps = [...LEADER, null].map((picture) => () => {
      this.#leader = picture;
      this.#turns++;
      this.#film.paint();
    });
    inSteps(steps, COUNT_PAUSE);
  }

  end() {
    this.#film.end();
    this.#backdrop.end();
    document.documentElement.removeAttribute('data-lit-title');
  }

  #paint(page) {
    this.#plan = planHall(page);
    document.documentElement.toggleAttribute('data-lit-title', Boolean(this.#plan.titleScreen)); // so the heading is dark
    paintRoom(this.#plan).showOn(this.#room);
    this.#film.paint();
  }

  #drawFilm(pen, frame) {
    const { projector, farScreen } = this.#plan ?? {};
    if (this.#leader && farScreen) {
      pen.drawImage(pictureOf(paintLeader(this.#leader, farScreen.width, farScreen.height)), farScreen.x, farScreen.y);
    }
    if (!projector) return;
    for (const { x, y, radius } of reelsOf(projector)) pen.drawImage(reelPicture(radius, frame + this.#turns), x - radius, y - radius);
  }
}

const pictureOf = (sheet) => sheet.showOn(document.createElement('canvas'));

const reels = new Map(); // they are drawn many times a second, so each picture is kept

function reelPicture(radius, frame) {
  const turn = frame % 4;
  const key = `${radius}/${turn}`;
  if (!reels.has(key)) {
    const sheet = new PixelSheet(reelSize(radius), reelSize(radius));
    paintReel(brushOn(sheet), 0, 0, radius, turn);
    reels.set(key, pictureOf(sheet));
  }
  return reels.get(key);
}
