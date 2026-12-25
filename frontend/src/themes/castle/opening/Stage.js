import { fitCanvas } from '../../pixel/PixelSheet.js';

/**
 * What a power draws with while a poster goes from one page to the other. From back to front: the gray that takes the color
 * out of the page, the dark over that gray, our pixels, and the poster on its way.
 * It lies on two pages, and `turnPage` shows the right one. So it knows nothing about the site: the small preview on the
 * Profile page is played on the same stage. How it all looks is in opening.css.
 */
export class Stage {
  #gray = layerOf('div', 'opening-gray');
  #front = layerOf('div', 'opening-front');
  #dark = layerOf('div', 'opening-dark');
  #canvas = layerOf('canvas', 'opening-pixels');
  #poster;
  #turnPage;

  /**
   * @param {HTMLElement} host  it covers this one
   * @param {object} scene
   * @param {Element} scene.poster  a copy of it moves
   * @param {{x: number, y: number, size: number}[]} scene.others  the other posters in sight: their middles, in our pixels
   * @param {(isNew: boolean) => void} scene.turnPage
   */
  constructor(host, { poster, others, turnPage }) {
    this.others = others;
    this.#turnPage = turnPage;
    this.#poster = poster.cloneNode(true);
    this.#poster.classList.add('opening-poster');
    this.#front.append(this.#dark, this.#canvas, this.#poster);
    host.append(this.#gray, this.#front);
    this.width = this.#front.clientWidth;
    this.height = this.#front.clientHeight;
    fitCanvas(this.#canvas, Math.ceil(this.width / 2), Math.ceil(this.height / 2));
    /** Draws in our pixels, each two of the screen's. */
    this.pen = this.#canvas.getContext('2d');
  }

  /**
   * Shows one moment, with an empty canvas.
   * @param {object} moment
   * @param {boolean} moment.isNew  which of the two pages
   * @param {{x: number, y: number, width: number, height: number}} moment.poster  where it is, in the screen's pixels
   * @param {{edge: import('./powers/places.js').Point[], light: number}} [moment.gray]  outside of this edge the page has no
   *   color. light: how much light is left there, 0 to 1
   */
  show({ isNew, poster, gray }) {
    this.pen.clearRect(0, 0, this.#canvas.width, this.#canvas.height);
    this.#turnPage(isNew);
    const [x, y] = [poster.x, poster.y].map((value) => Math.round(value / 2) * 2);
    Object.assign(this.#poster.style, { width: `${poster.width}px`, height: `${poster.height}px`, transform: `translate(${x}px, ${y}px)`, visibility: 'visible' });
    this.#gray.style.clipPath = this.#dark.style.clipPath = gray ? outsideOf(gray.edge) : '';
    this.#dark.style.opacity = gray ? 1 - gray.light : 0;
  }

  remove() {
    this.#gray.remove();
    this.#front.remove();
  }
}

function layerOf(tag, className) {
  const layer = document.createElement(tag);
  layer.className = className;
  layer.setAttribute('aria-hidden', 'true');
  return layer;
}

/** All of the stage with a hole in it. */
function outsideOf(edge) {
  const points = [...edge, edge[0]].map(({ x, y }) => `${Math.round(x) * 2}px ${Math.round(y) * 2}px`);
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${points.join(', ')})`;
}
