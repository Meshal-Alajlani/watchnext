const WINGBEAT = 85; // milliseconds
const LEAVES_SMALL = 70; // so long they look small, as if they came from deep inside the cape
const LONGEST_FLIGHT = 4000; // by then even the slowest bat has flown past the edge of a very wide screen
const SPEEDS_UP = 60;

/** The bats that burst out of his cape. They fly on by themselves, whatever he does meanwhile, also when more follow. */
export class Flock {
  #bats;
  #sheet;
  #flights = []; // how long each burst has been in the air

  /** @param {object[]} bats  where each one starts, seen from his feet, which way and how fast  @param {CanvasImageSource} sheet  big up, big down, small up, small down */
  constructor(bats, sheet) {
    this.#bats = bats;
    this.#sheet = sheet;
  }

  get isFlying() {
    return this.#flights.length > 0;
  }

  /** late: how many milliseconds ago they left. */
  release(late = 0) {
    this.#flights.push(late);
  }

  update(ms) {
    this.#flights = this.#flights.map((time) => time + ms).filter((time) => time < LONGEST_FLIGHT);
  }

  draw(pen, x, y) {
    for (const time of this.#flights) {
      for (const bat of this.#bats) if (time >= bat.late) this.#drawBat(pen, bat, time, x, y);
    }
  }

  #drawBat(pen, bat, time, x, y) {
    const flown = time - bat.late;
    const seconds = flown / 1000;
    const far = bat.speed * seconds + SPEEDS_UP * seconds ** 2;
    const sway = Math.sin(seconds * 11 + bat.wave) * 3 * Math.min(1, seconds * 4);
    const isSmall = bat.isSmall || flown < LEAVES_SMALL;
    const wings = Math.floor((time + bat.wave * 40) / WINGBEAT) % 2;
    const width = this.#sheet.width / 4;
    const { height } = this.#sheet;
    const left = Math.round(x + bat.x + Math.cos(bat.way) * far - width / 2);
    const top = Math.round(y + bat.y - Math.sin(bat.way) * far + sway - height / 2);
    pen.drawImage(this.#sheet, ((isSmall ? 2 : 0) + wings) * width, 0, width, height, left, top, width, height);
  }
}
