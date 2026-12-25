/**
 * What the user has, in numbers, like how many anime they like. Observer pattern, like Moments: a theme can show the numbers
 * in its own way, and the app doesn't know how.
 * @typedef {{likes: number, dislikes: number, watchlist: number, sectionLikes: {movies: number, tv: number, anime: number}}} Numbers
 */
export class Tally {
  /** null while nobody is signed in. @type {Numbers|null} */
  numbers = null;
  #listeners = new Set();

  /** Calls the listener after every change. Returns a function that stops it. */
  follow(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  /** @param {Numbers|null} numbers */
  tell(numbers) {
    this.numbers = numbers;
    this.#listeners.forEach((listener) => {
      try {
        listener(numbers);
      } catch (error) {
        console.error(error); // whoever shows them must never stop the app
      }
    });
  }
}
