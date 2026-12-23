const GIVE_UP_AFTER = 10_000; // milliseconds to wait for a page to be long enough again
const NEAR = 2; // pixels; browsers round scroll positions
const ON_PURPOSE = 8; // pixels upwards; less is a finger resting on the screen

/**
 * Scrolls the page to `top`: now, after the first picture (Safari may still be finishing its swipe), and again each
 * time the page grows, until it gets there. Only a visitor who really scrolls up stops it; a touch doesn't.
 * @returns {{underway: () => boolean, stop: () => void}}
 */
export function returnTo(top) {
  let placed = 0; // where we put the page last
  let underway = true;
  let settled = false; // after the first picture
  let frame;

  const stop = () => {
    underway = false;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    growth.disconnect();
    window.removeEventListener('scroll', onScroll);
  };
  const go = () => {
    window.scrollTo(0, top);
    placed = window.scrollY;
  };
  const arrive = () => {
    go();
    if (settled && placed >= top - NEAR) stop();
  };
  const onScroll = () => {
    const end = document.documentElement.scrollHeight - window.innerHeight; // a page that got shorter also moves up
    if (window.scrollY < Math.min(placed, end) - ON_PURPOSE) stop();
  };

  const timer = setTimeout(stop, GIVE_UP_AFTER);
  const growth = new ResizeObserver(arrive);
  go();
  frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      settled = true;
      arrive();
    });
  });
  growth.observe(document.body);
  window.addEventListener('scroll', onScroll, { passive: true });
  return { underway: () => underway, stop };
}
