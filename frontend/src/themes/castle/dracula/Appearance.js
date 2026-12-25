const IN_FLIGHT = 33; // milliseconds from one picture to the next while bats are in the air

/** Dracula and his bats as one thing for the page, so nobody outside has to know in which order they move. */
export class Appearance {
  #dracula;
  #flock;

  /** @param {import('./Dracula.js').Dracula} dracula  @param {import('./Flock.js').Flock} flock */
  constructor(dracula, flock) {
    this.#dracula = dracula;
    this.#flock = flock;
  }

  get stateName() {
    return this.#dracula.stateName;
  }

  /** So many milliseconds nothing about them changes, so nothing has to be drawn. */
  get rest() {
    return this.#flock.isFlying ? Math.min(IN_FLIGHT, this.#dracula.rest) : this.#dracula.rest;
  }

  /** The bats first: those that he lets out in this step already know how late they are. */
  update(ms) {
    this.#flock.update(ms);
    this.#dracula.update(ms);
  }

  tell(event) {
    this.#dracula.tell(event);
  }

  draw(pen, x, y) {
    this.#dracula.draw(pen, x, y);
    this.#flock.draw(pen, x, y);
  }
}
