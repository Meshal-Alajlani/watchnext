import { useEffect, useRef } from 'react';

const FAR_ENOUGH = 80; // pixels
const FLICK = 0.5; // pixels per millisecond: a quick flick may be shorter
const BACK_UP = { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }; // --ease-out in tokens.css

/**
 * Lets a finger pull a panel down from the bottom of the screen. It follows the finger. Far or fast enough calls
 * onSwiped, with the panel still where the finger left it, and anything less lets it slide back up.
 * Something inside that is scrolled down moves first, and sideways belongs to the rows in it.
 */
export function useSwipeDown(ref, onSwiped) {
  const latest = useRef(onSwiped);
  useEffect(() => {
    latest.current = onSwiped;
  });

  useEffect(() => {
    const panel = ref.current;
    let start = null; // { x, y, time, pulls }

    const slideBack = () => {
      panel.animate([{ transform: panel.style.transform }, { transform: 'none' }], BACK_UP);
      panel.style.transform = '';
    };

    const onTouchStart = (event) => {
      if (start?.pulls) slideBack(); // a second finger ends the pull
      const [finger] = event.touches;
      const canPull = event.touches.length === 1 && isAtTheBottom(panel) && !isScrolledDown(event.target, panel);
      start = canPull ? { x: finger.clientX, y: finger.clientY, time: event.timeStamp, pulls: null } : null;
    };
    const onTouchMove = (event) => {
      if (!start) return;
      const [finger] = event.touches;
      const down = finger.clientY - start.y;
      start.pulls ??= down > Math.abs(finger.clientX - start.x); // the first movement decides
      if (!start.pulls) return;
      if (event.cancelable) event.preventDefault(); // the finger moves the panel and not what is in it
      panel.style.transform = `translateY(${Math.max(0, down)}px)`;
    };
    const onTouchEnd = (event) => {
      const from = start;
      start = null;
      if (!from?.pulls) return;
      const down = event.changedTouches[0].clientY - from.y;
      const speed = down / (event.timeStamp - from.time);
      if (event.type === 'touchend' && (down > FAR_ENOUGH || (down > 20 && speed > FLICK))) {
        latest.current();
      } else {
        slideBack();
      }
    };

    panel.addEventListener('touchstart', onTouchStart, { passive: true });
    panel.addEventListener('touchmove', onTouchMove, { passive: false }); // React's own can't stop the scrolling
    panel.addEventListener('touchend', onTouchEnd);
    panel.addEventListener('touchcancel', onTouchEnd);
    return () => {
      panel.removeEventListener('touchstart', onTouchStart);
      panel.removeEventListener('touchmove', onTouchMove);
      panel.removeEventListener('touchend', onTouchEnd);
      panel.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [ref]);
}

function isAtTheBottom(panel) {
  return panel.getBoundingClientRect().bottom >= window.innerHeight - 1;
}

function isScrolledDown(element, panel) {
  for (let node = element; node && node !== panel.parentNode; node = node.parentNode) {
    if (node.scrollTop > 0) return true;
  }
  return false;
}
