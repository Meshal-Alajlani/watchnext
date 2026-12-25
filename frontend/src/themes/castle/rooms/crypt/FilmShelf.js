const CARDS = ['.MovieRow__row', '.MovieGrid__grid'].map((where) => `${where} .MovieCard__card:not(:has(.MovieCard__liked, .MovieCard__disliked))`).join();
const DAY = 24 * 60 * 60 * 1000;
const ALREADY_SEEN = /\/ratings\/?$/; // every title on this page is one the user has rated

/**
 * The films in the coffin. They are those on the page, so nothing has to be asked for, and each page has others: a show on
 * "TV shows", a saved title on the watchlist. The first one is the same all day.
 */
export class FilmShelf {
  #host;
  #link = null;
  #given = 0;

  /** @param {HTMLElement} host */
  constructor(host) {
    this.#host = document.createElement('div');
    this.#host.className = 'ct-shelf';
    this.#host.setAttribute('aria-live', 'polite');
    host.append(this.#host);
  }

  /** Puts the next film out. Returns whether there is one. */
  next() {
    const cards = ALREADY_SEEN.test(window.location.pathname) ? [] : [...document.querySelectorAll(CARDS)].filter((card) => card.querySelector('img'));
    this.clear();
    if (!cards.length) return false;
    const today = Math.floor(Date.now() / DAY) * 7;
    this.#show(cards[(today + this.#given++) % cards.length]);
    return true;
  }

  clear() {
    this.#link?.remove();
    this.#link = null;
  }

  end() {
    this.#host.remove();
  }

  #show(card) {
    const opens = card.querySelector('.MovieCard__link');
    const poster = card.querySelector('img');
    const link = Object.assign(document.createElement('a'), { className: 'ct-film', href: opens.href });
    const picture = Object.assign(document.createElement('img'), { className: 'ct-film-poster', src: poster.currentSrc || poster.src, alt: '' });
    const text = Object.assign(document.createElement('span'), { className: 'ct-film-text' });
    const title = Object.assign(document.createElement('strong'), { className: 'ct-film-title', textContent: card.querySelector('.MovieCard__title').textContent });
    text.append(title, ...[...card.querySelectorAll('.CardFacts__facts')].map((facts) => facts.cloneNode(true)));
    link.append(picture, text);
    link.addEventListener('click', (event) => openLike(event, opens));
    this.#host.append(link);
    this.#link = link;
  }
}

/** The card opens its title without loading the site again, so the film does what a click on the card does. */
function openLike(event, link) {
  const opensNewTab = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (opensNewTab || !link.isConnected) return;
  event.preventDefault();
  link.click();
}
