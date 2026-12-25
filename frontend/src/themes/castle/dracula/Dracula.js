/**
 * Dracula himself (State pattern: the context). He is always in exactly one state and lets it do the work. Only a state
 * says when he changes, never somebody from outside: the page tells him what happened, and his state answers.
 *
 * @typedef {object} State
 * @property {() => void} enter  starts from the beginning, also when he was in this state before
 * @property {(ms: number) => Change|null} update  time goes on. A Change when the state is over
 * @property {(event: string) => Change|null} tell  something happened. null when this state doesn't care
 * @property {number} rest  so many milliseconds nothing about him changes
 * @property {(pen: CanvasRenderingContext2D, x: number, y: number) => void} draw  x, y: the middle of his feet, on the floor
 *
 * @typedef {{to: string, spare: number}} Change  the next state, and the milliseconds that already belong to it
 */
export class Dracula {
  #states;
  #name;

  /** @param {Record<string, State>} states  @param {string} first  the name of his first state */
  constructor(states, first) {
    this.#states = states;
    this.#enter(first);
  }

  get stateName() {
    return this.#name;
  }

  get rest() {
    return this.#state.rest;
  }

  update(ms) {
    this.#follow(this.#state.update(ms));
  }

  tell(event) {
    this.#follow(this.#state.tell(event));
  }

  draw(pen, x, y) {
    this.#state.draw(pen, x, y);
  }

  get #state() {
    return this.#states[this.#name];
  }

  #enter(name) {
    if (!this.#states[name]) throw new Error(`Dracula has no state "${name}"`);
    this.#name = name;
    this.#state.enter();
  }

  /** The time left over goes to the next state, so nothing is lost however long a step was. */
  #follow(change) {
    while (change) {
      this.#enter(change.to);
      change = this.#state.update(change.spare);
    }
  }
}
