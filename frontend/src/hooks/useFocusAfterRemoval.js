import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * A rated title leaves its list, and the button that had the focus goes with it. Without this, somebody with a keyboard
 * or a screen reader would be thrown back to the top of the page. A mouse doesn't need it, so there nothing happens.
 * ref: the element around everything that can leave. order: different whenever something left.
 * successor: (container, index) => the element that gets the focus instead. index: which child of the container it was in.
 */
export function useFocusAfterRemoval(ref, order, successor) {
  const last = useRef(null); // { element, index }

  useEffect(() => {
    const container = ref.current;
    if (!container) return undefined;
    const remember = ({ target }) => {
      const matters = target.matches(':focus-visible') || !window.matchMedia('(hover: hover)').matches;
      const index = [...container.children].findIndex((child) => child.contains(target));
      last.current = matters ? { element: target, index } : null;
    };
    container.addEventListener('focusin', remember);
    return () => container.removeEventListener('focusin', remember);
  }, [ref, order]);

  useLayoutEffect(() => {
    const gone = last.current && !last.current.element.isConnected && document.activeElement === document.body;
    if (gone) successor(ref.current, last.current.index)?.focus({ preventScroll: true });
  });
}

/** For a list of cards: the link of the card that took the place, or of the last one. */
export function nextCard(list, index) {
  return list?.children[Math.min(index, list.children.length - 1)]?.querySelector('a') ?? null;
}
