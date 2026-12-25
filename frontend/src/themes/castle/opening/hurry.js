const SIGNS = ['pointerdown', 'keydown', 'wheel', 'popstate', 'visibilitychange'];
const DOUBLE_CLICK = 400; // milliseconds: some click everything twice, which doesn't mean they are in a hurry
const CLICK_FOLLOWS = 500; // milliseconds: the click of a press comes within this time

/** Calls back once, as soon as the visitor does anything else: nobody has to wait for an animation. Returns how to stop it. */
export function onHurry(callback) {
  const start = performance.now();
  const listeners = new AbortController();
  const notice = (event) => {
    if (event.repeat) return; // the key that opened the title is still down
    const isPress = event.type === 'pointerdown';
    if (isPress && performance.now() - start < DOUBLE_CLICK) return;
    listeners.abort();
    if (isPress) ignoreNextClick();
    callback();
  };
  SIGNS.forEach((sign) => window.addEventListener(sign, notice, { capture: true, passive: true, signal: listeners.signal }));
  return () => listeners.abort();
}

/** The press was only meant to end the animation, not for a button that is there now. */
function ignoreNextClick() {
  const ignore = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };
  const options = { capture: true, once: true };
  window.addEventListener('click', ignore, options);
  setTimeout(() => window.removeEventListener('click', ignore, options), CLICK_FOLLOWS);
}
