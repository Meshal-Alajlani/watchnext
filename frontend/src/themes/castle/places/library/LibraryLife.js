import { drawFlame, drawHalo } from '../../drawing/flame.js';
import { SecretDoor } from './SecretDoor.js';
import { followSearch } from './searching.js';

/** The candles, which follow the search. And whoever touches the books finds out that one shelf is a door. */
export class LibraryLife {
  #door;
  #stopFollowing;

  /** @param {import('../places.js').Company} company */
  constructor({ redraw, repaint }) {
    this.#door = new SecretDoor(redraw);
    this.#stopFollowing = followSearch(repaint);
  }

  draw(pen, plan, frame) {
    this.#door.draw(pen, plan);
    plan.candles.forEach(({ x, y, isLit }, i) => {
      if (!isLit) return;
      drawHalo(pen, x, y - 3, 8, ['#6b3a22', '#3d2019']);
      drawFlame(pen, x, y, frame + i * 3);
    });
  }

  touchables({ shelves, wall }) {
    return shelves.map(({ x, top, width }) => ({ x, y: top, right: x + width, bottom: wall }));
  }

  touch() {
    this.#door.open();
  }

  end() {
    this.#door.end();
    this.#stopFollowing();
  }
}
