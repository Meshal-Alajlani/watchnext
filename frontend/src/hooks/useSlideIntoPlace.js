import { useLayoutEffect, useRef } from 'react';

const TIMING = { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }; // --ease-out in tokens.css

/**
 * When a card leaves a list, or the order changes, the others slide to their new place instead of jumping there.
 * ref: the element whose children are the cards. order: different whenever they changed places.
 */
export function useSlideIntoPlace(ref, order) {
  const before = useRef({ width: 0, places: new WeakMap() }); // card => where it was

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    const { width, places } = before.current;
    const now = { width: list.clientWidth, places: new WeakMap() };
    before.current = now;
    const cards = [...list.children].map((card) => ({ card, x: card.offsetLeft, y: card.offsetTop }));
    cards.forEach(({ card, x, y }) => now.places.set(card, { x, y }));
    // After turning the phone everything is somewhere else, which isn't the list's doing.
    if (width !== now.width || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const moved = cards.filter(({ card, x, y }) => places.has(card) && (places.get(card).x !== x || places.get(card).y !== y));
    const seen = moved.filter(({ card }) => isOnScreen(card)); // the rest would be work for nobody
    seen.forEach(({ card, x, y }) => {
      const from = places.get(card);
      card.animate([{ transform: `translate(${from.x - x}px, ${from.y - y}px)` }, { transform: 'none' }], TIMING);
    });
  }, [ref, order]);
}

function isOnScreen(element) {
  const { top, bottom, left, right } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight && right > 0 && left < window.innerWidth;
}
