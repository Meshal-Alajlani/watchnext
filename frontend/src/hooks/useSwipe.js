import { useRef } from 'react';

const FAR_ENOUGH = 45; // pixels; less is a tap or a shaky finger

/**
 * Lets a finger swipe an element that doesn't scroll by itself. Spread the result on it:
 *   <div {...useSwipe(go)}>   // go(1) = next (swiped left), go(-1) = previous
 */
export function useSwipe(go) {
  const start = useRef(null);
  return {
    onTouchStart: (event) => {
      const [finger] = event.touches;
      start.current = event.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null; // two fingers zoom
    },
    onTouchEnd: (event) => {
      if (!start.current) return;
      const [finger] = event.changedTouches;
      const across = finger.clientX - start.current.x;
      const down = finger.clientY - start.current.y;
      start.current = null;
      // Mostly sideways: a finger that scrolls the page also moves a little to the side.
      if (Math.abs(across) >= FAR_ENOUGH && Math.abs(across) > 1.5 * Math.abs(down)) go(across < 0 ? 1 : -1);
    },
  };
}
