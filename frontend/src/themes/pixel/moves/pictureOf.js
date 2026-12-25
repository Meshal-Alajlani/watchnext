const PICTURES = '.MovieCard__media, .WideCardFrame__card, .HomeHero__heroPoster, .Tonight__poster, .Upcoming__card';
const INSIDE = '.WideCardFrame__poster, .Upcoming__poster'; // of a card that shows more than the poster
const BAR = 70; // the bar at the top covers this much

/** The poster of this title that is on the screen now, the nearest to what was pressed. undefined when there is none. */
export function pictureOf(item, pressed) {
  const address = `/movie/${item.id}`;
  const links = [...document.querySelectorAll(`a[href$="${CSS.escape(address)}"]`)];
  const pictures = links.map((link) => link.closest(PICTURES)).filter(Boolean);
  const all = pictures.map((picture) => picture.querySelector(INSIDE) ?? picture);
  if (window.location.pathname.endsWith(address)) all.unshift(...document.querySelectorAll('.Movie__poster'));

  const [x, y] = pressed ? middleOf(pressed) : [0, 0];
  const distance = (picture) => {
    const [pictureX, pictureY] = middleOf(picture.getBoundingClientRect());
    return Math.hypot(pictureX - x, pictureY - y);
  };
  return all.filter(isOnScreen).sort((a, b) => distance(a) - distance(b))[0];
}

const middleOf = (rect) => [rect.left + rect.width / 2, rect.top + rect.height / 2];

export function isOnScreen(element) {
  const { width, top, right, bottom, left } = element.getBoundingClientRect();
  return width > 0 && bottom > BAR && top < window.innerHeight && right > 0 && left < window.innerWidth;
}
