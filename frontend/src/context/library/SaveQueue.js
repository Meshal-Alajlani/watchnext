/**
 * Saves the changes of one title one after the other, in the order they were made. Without it, tapping "Next episode"
 * twice could reach the server the wrong way round. Titles don't wait for each other.
 */
export class SaveQueue {
  #newest = new Map(); // item id => the promise of its newest save

  /** save: starts it and never fails. Returns { result, isNewest }: no newer change of the same title is waiting. */
  async add(id, save) {
    const turn = (this.#newest.get(id) ?? Promise.resolve()).then(save);
    this.#newest.set(id, turn);
    const result = await turn;
    return { result, isNewest: this.#newest.get(id) === turn };
  }
}
