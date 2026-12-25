import { wantsCalm } from '../../../pixel/calm.js';

const STEP = 0.14; // how much farther the lid is open after one frame
const FRAME = 45; // milliseconds
const HINTS = { every: 26, for: 8 }; // frames in which the plate says that one may touch it
const WAKING = 1700; // milliseconds
const SAID_FOR = 2600;

const PLATE = {
  asleep: { rests: 'ASLEEP UNTIL DARK', hint: 'KNOCK' },
  out: { rests: 'OUT UNTIL DAWN', hint: 'LOOK INSIDE' },
  woken: { rests: 'YOU WOKE HIM', hint: 'LOOK INSIDE' },
};

/**
 * The coffin keeps the Count's hours: by day he's in it, and at night it stands open. Who knocks by day wakes him, and
 * whoever looks inside finds a film.
 */
export class Coffin {
  #hours;
  #shelf;
  #onChange;
  #onWake;
  #openness;
  #said = null; // what the plate says instead, for a moment or as long as the film is out
  #lid = 0;
  #timers = [];
  #stop;

  /**
   * @param {object} parts
   * @param {import('../../CountsHours.js').CountsHours} parts.hours
   * @param {{next: () => boolean, clear: () => void}} parts.shelf  the films in it. next() shows one, if there is any
   * @param {() => void} parts.onChange  it has to be painted again
   * @param {() => void} parts.onWake  he flies out
   */
  constructor({ hours, shelf, onChange, onWake }) {
    [this.#hours, this.#shelf, this.#onChange, this.#onWake] = [hours, shelf, onChange, onWake];
    this.#openness = hours.isUp ? 1 : 0;
    this.#stop = hours.follow(() => this.#moveLid());
  }

  /** 0: closed. 1: open. */
  get openness() {
    return this.#openness;
  }

  /** What the plate says now. */
  wordsAt(frame) {
    if (this.#said) return this.#said;
    const { rests, hint } = PLATE[!this.#hours.isUp ? 'asleep' : this.#hours.isWoken ? 'woken' : 'out'];
    return frame % HINTS.every >= HINTS.every - HINTS.for ? hint : rests;
  }

  /** Night falls, or it gets light, while somebody looks at it. */
  keepHours() {
    if (!this.#lid && this.#openness !== (this.#hours.isUp ? 1 : 0)) this.#moveLid();
  }

  knock() {
    this.#stopTimers();
    if (this.#hours.isUp) return this.#giveFilm('HE LEFT YOU THIS', 'NOTHING IN HERE');
    this.#hours.wake();
    this.#onWake();
    this.#say('YOU WOKE ME');
    return this.#later(() => this.#giveFilm('THEN WATCH THIS', 'GO AWAY'), WAKING);
  }

  closeFilm() {
    if (this.#said === null) return;
    this.#stopTimers();
    this.#shelf.clear();
    this.#say(null);
  }

  end() {
    this.#stop();
    clearInterval(this.#lid);
    this.#stopTimers();
  }

  #giveFilm(words, wordsWithout) {
    if (this.#shelf.next()) return this.#say(words);
    this.#say(wordsWithout);
    return this.#later(() => this.#say(null), SAID_FOR);
  }

  #say(words) {
    this.#said = words;
    this.#onChange();
  }

  #stopTimers() {
    this.#timers.forEach(clearTimeout);
    this.#timers = [];
  }

  #later(action, pause) {
    this.#timers.push(setTimeout(action, pause));
  }

  #moveLid() {
    clearInterval(this.#lid);
    const aim = this.#hours.isUp ? 1 : 0;
    const step = () => {
      const left = aim - this.#openness;
      this.#openness = Math.abs(left) <= STEP || wantsCalm() ? aim : this.#openness + Math.sign(left) * STEP;
      if (this.#openness === aim) {
        clearInterval(this.#lid);
        this.#lid = 0;
      }
      this.#onChange();
    };
    this.#lid = setInterval(step, FRAME);
    step();
  }
}
