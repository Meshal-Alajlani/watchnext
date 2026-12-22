import { useCallback, useEffect, useRef, useState } from 'react';

const SLACK = 8; // pixels; browsers round scroll positions

/**
 * Turns a horizontally scrolling element into pages, one screen of cards each.
 * Swiping, a trackpad and the arrows all move the same scroll position, so they can never disagree.
 *
 *   const { ref, page, pages, go } = useCarousel(items.length);   // go(1) = next page, go(-1) = previous
 */
export function useCarousel(count) {
  const ref = useRef(null);
  const target = useRef(null); // where the arrows are heading, so quick clicks add up
  const [place, setPlace] = useState({ page: 0, pages: 1 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let settled;
    const update = () => {
      const next = placeOf(element);
      setPlace((old) => (old.page === next.page && old.pages === next.pages ? old : next));
      clearTimeout(settled);
      settled = setTimeout(() => (target.current = null), 150);
    };
    const resize = new ResizeObserver(update); // also reports the first size
    resize.observe(element);
    element.addEventListener('scroll', update, { passive: true });
    return () => {
      clearTimeout(settled);
      resize.disconnect();
      element.removeEventListener('scroll', update);
    };
  }, [count]);

  const go = useCallback((direction) => {
    const element = ref.current;
    const { page, pages } = placeOf(element);
    target.current = Math.min(pages - 1, Math.max(0, (target.current ?? page) + direction));
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollTo({ left: target.current * pageWidth(element), behavior: calm ? 'auto' : 'smooth' });
  }, []);

  return { ref, ...place, go };
}

function placeOf(element) {
  const end = element.scrollWidth - element.clientWidth;
  if (end <= SLACK) return { page: 0, pages: 1 };
  const width = pageWidth(element);
  const pages = Math.ceil((end - SLACK) / width) + 1;
  const atEnd = element.scrollLeft >= end - SLACK;
  return { page: atEnd ? pages - 1 : Math.min(pages - 2, Math.round(element.scrollLeft / width)), pages };
}

// The visible cards plus one gap: scrolling this far puts the next card exactly where the first one was.
function pageWidth(element) {
  const style = getComputedStyle(element);
  return element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) + parseFloat(style.columnGap);
}
