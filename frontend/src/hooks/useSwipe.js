import { useRef } from 'react';

const FAR_ENOUGH = 45; // pixels; less is a tap or a shaky finger
const CLEAR = 8; // pixels until it's clear whether the finger goes sideways or scrolls the page

/**
 * Lets a finger swipe an element that doesn't scroll by itself. Spread the result on it:
 *   <div {...useSwipe(go)}>   // go(1) = next (swiped left), go(-1) = previous
 * Meanwhile the element has `data-dragged` and `--drag`, how far the finger is, so the CSS can let things follow it.
 * It also needs `touch-action: pan-y`.
 */
export function useSwipe(go) {
  const start = useRef(null); // { x, y, sideways }

  const letGo = (element) => {
    start.current = null;
    element.removeAttribute('data-dragged');
    element.style.removeProperty('--drag');
  };

  return {
    onTouchStart: (event) => {
      const [finger] = event.touches;
      start.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY, sideways: null } : null; // two fingers zoom
    },
    onTouchMove: (event) => {
      const from = start.current;
      if (!from) return;
      const [finger] = event.touches;
      const across = finger.clientX - from.x;
      const down = finger.clientY - from.y;
      if (from.sideways === null && Math.hypot(across, down) >= CLEAR) from.sideways = Math.abs(across) > 1.5 * Math.abs(down);
      if (!from.sideways) return;
      event.currentTarget.setAttribute('data-dragged', '');
      event.currentTarget.style.setProperty('--drag', `${Math.round(across)}px`);
    },
    onTouchEnd: (event) => {
      const from = start.current;
      letGo(event.currentTarget);
      if (!from?.sideways) return;
      const across = event.changedTouches[0].clientX - from.x;
      if (Math.abs(across) >= FAR_ENOUGH) go(across < 0 ? 1 : -1);
    },
    onTouchCancel: (event) => letGo(event.currentTarget),
  };
}
